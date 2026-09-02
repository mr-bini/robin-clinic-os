"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { ROLES } from "@/lib/rbac";
import { logAuditAction } from "@/lib/audit";
import { sendClinicInviteEmail } from "@/lib/notifications";

const CreateClinicSchema = z.object({
  clinicName: z.string().min(2, "Clinic name must be at least 2 characters"),
  subdomain: z.string().min(3, "Subdomain must be at least 3 characters").regex(/^[a-z0-9]+$/, "Subdomain must contain only lowercase letters and numbers without spaces"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
});

export async function createClinicAction(formData: FormData) {
  try {
    const rawData = Object.fromEntries(formData.entries());
    const validatedData = CreateClinicSchema.parse(rawData);

    // Generate a secure temporary password
    const tempPassword = crypto.randomBytes(6).toString("hex");
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    // Use the Platform Admin bypass RLS extension
    const result = await prisma.withBypassRls(async (tx) => {
      const existingTenant = await tx.tenant.findUnique({
        where: { subdomain: validatedData.subdomain },
      });
      if (existingTenant) {
        throw new Error("Subdomain is already in use.");
      }

      // Execute transaction: create Tenant and assign first User
      const tenant = await tx.tenant.create({
        data: {
          name: validatedData.clinicName,
          subdomain: validatedData.subdomain,
        },
      });

      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email: validatedData.email,
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          passwordHash,
          role: ROLES.CLINIC_ADMIN,
        },
      });

      return { tenant, user };
    });

    // Record Audit Log for Platform-level action (tenantId is null because platform admin did it)
    await logAuditAction({
      tenantId: null, // Platform action
      userId: null,   // Would be the Platform Admin's ID if we extract it from session
      action: "CREATE",
      resource: "TENANT",
      resourceId: result.tenant.id,
      metadata: { subdomain: result.tenant.subdomain }
    });

    // Dispatch the welcome email asynchronously
    sendClinicInviteEmail({
      email: validatedData.email,
      firstName: validatedData.firstName,
      clinicName: result.tenant.name,
      subdomain: result.tenant.subdomain,
      tempPassword,
    }).catch((err) => {
      console.error("Failed to send invite email:", err);
    });

    return {
      success: true,
      data: {
        clinicName: result.tenant.name,
        subdomain: result.tenant.subdomain,
        adminEmail: result.user.email,
      }
    };

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return { success: false, error: (error as any).errors[0].message };
    }
    return { success: false, error: error.message || "Failed to create clinic" };
  }
}
