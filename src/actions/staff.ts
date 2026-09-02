"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { sendClinicInviteEmail } from "@/lib/notifications";

export async function inviteStaffAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.tenantId || !session?.user?.id) throw new Error("Unauthorized");
  
  if (session.user.role !== "CLINIC_ADMIN") {
    throw new Error("Only Clinic Admins can invite staff");
  }

  const tenantId = session.user.tenantId;
  const adminId = session.user.id;
  
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const role = formData.get("role") as string;

  if (!firstName || !lastName || !email || !role) {
    throw new Error("All fields are required");
  }

  // Generate a random temporary password (e.g. Temp-123456)
  const tempPassword = `Temp-${Math.random().toString(36).slice(-6)}${Math.floor(Math.random() * 100)}!`;
  const hashedPassword = await bcrypt.hash(tempPassword, 10);

  // We need to fetch the tenant details to send the invite email with the correct subdomain
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId }
  });

  if (!tenant) throw new Error("Tenant not found");

  await prisma.withTenantContext(tenantId, async (tx) => {
    // Check if user already exists
    const existingUser = await tx.user.findFirst({ where: { email } });
    if (existingUser) throw new Error("User with this email already exists");

    const newUser = await tx.user.create({
      data: {
        tenantId,
        firstName,
        lastName,
        email,
        passwordHash: hashedPassword,
        role,
      }
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        userId: adminId,
        action: "CREATE_USER",
        resource: "User",
        resourceId: newUser.id,
        metadata: { email: newUser.email, role: newUser.role },
      }
    });
  });

  // Asynchronously send the invitation email to the new staff member
  // We do not await this, so it doesn't block the UI response
  sendClinicInviteEmail({
    email,
    firstName,
    clinicName: tenant.name,
    subdomain: tenant.subdomain,
    tempPassword,
  }).catch(err => console.error("Failed to send invite email:", err));

  revalidatePath("/staff");
}
