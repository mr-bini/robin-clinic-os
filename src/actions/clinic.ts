"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAuditAction } from "@/lib/audit";

import { RegisterPatientSchema } from "@/lib/schemas";

export async function registerPatientAction(formData: FormData) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    const subdomain = session?.user?.tenantSubdomain;

    if (!tenantId || !subdomain) {
      throw new Error("Unauthorized: Invalid tenant context");
    }

    const rawData = Object.fromEntries(formData.entries());
    const validatedData = RegisterPatientSchema.parse(rawData);

    // Enforce tenant isolation using the extension from Phase 2
    const patient = await prisma.withTenantContext(tenantId, async (tx) => {
      // 1. Duplicate Detection
      const existingPatient = await tx.patient.findFirst({
        where: {
          phone: validatedData.phone,
          // tenantId is implicitly filtered by RLS, but Prisma still needs it logically or RLS handles it
          tenantId: tenantId, 
        },
      });

      if (existingPatient) {
        throw new Error(`Duplicate detected: Patient with phone ${validatedData.phone} is already registered.`);
      }

      // 2. MRN Generation
      // Calculate count within this tenant to generate the sequence
      const patientCount = await tx.patient.count({
        where: { tenantId }
      });
      
      const sequence = (patientCount + 1).toString().padStart(4, "0");
      const prefix = subdomain.substring(0, 4).toUpperCase();
      const mrn = `${prefix}-${sequence}`;

      // 3. Create Patient
      return await tx.patient.create({
        data: {
          tenantId,
          mrn,
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          phone: validatedData.phone,
          gender: validatedData.gender,
        }
      });
    });

    // 4. Record Audit Log
    await logAuditAction({
      tenantId,
      userId: session?.user?.id,
      action: "CREATE",
      resource: "PATIENT",
      resourceId: patient.id,
      metadata: { mrn: patient.mrn }
    });

    return {
      success: true,
      data: {
        id: patient.id,
        mrn: patient.mrn
      }
    };

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return { success: false, error: (error as any).errors[0].message };
    }
    return { success: false, error: error.message || "Failed to register patient" };
  }
}

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function createDepartmentAction(formData: FormData) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) throw new Error("Unauthorized");

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    await prisma.withTenantContext(tenantId, async (tx) => {
      await tx.department.create({
        data: {
          tenantId,
          name,
          description: description || null,
        }
      });
    });

    revalidatePath("/staff");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create department" };
  }
}

export async function deleteDepartmentAction(departmentId: string) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) throw new Error("Unauthorized");

    await prisma.withTenantContext(tenantId, async (tx) => {
      await tx.department.delete({
        where: { id: departmentId }
      });
    });

    revalidatePath("/staff");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete department" };
  }
}

export async function createClinicStaffAction(formData: FormData) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) throw new Error("Unauthorized");

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const role = formData.get("role") as string;
    const departmentId = formData.get("departmentId") as string;

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.withTenantContext(tenantId, async (tx) => {
      await tx.user.create({
        data: {
          tenantId,
          email,
          passwordHash,
          firstName,
          lastName,
          role,
          departmentId: departmentId || null,
        }
      });
    });

    revalidatePath("/staff");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create staff" };
  }
}

export async function updateClinicStaffAction(formData: FormData) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) throw new Error("Unauthorized");

    const userId = formData.get("userId") as string;
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const role = formData.get("role") as string;
    const departmentId = formData.get("departmentId") as string;

    await prisma.withTenantContext(tenantId, async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          firstName,
          lastName,
          role,
          departmentId: departmentId || null,
        }
      });
    });

    revalidatePath("/staff");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update staff" };
  }
}

export async function toggleClinicStaffStatusAction(userId: string, currentStatus: boolean) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    if (!tenantId) throw new Error("Unauthorized");

    await prisma.withTenantContext(tenantId, async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { isActive: !currentStatus }
      });
    });

    revalidatePath("/staff");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to toggle status" };
  }
}
