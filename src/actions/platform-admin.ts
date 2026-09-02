"use server";

import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

export async function toggleTenantStatusAction(tenantId: string, currentStatus: boolean) {
  try {
    const newIsActive = !currentStatus;
    const newSubscriptionStatus = newIsActive ? "ACTIVE" : "SUSPENDED";

    await prisma.withBypassRls(async (tx) => {
      await tx.tenant.update({
        where: { id: tenantId },
        data: {
          isActive: newIsActive,
          subscriptionStatus: newSubscriptionStatus,
        }
      });
    });

    await logAuditAction({
      tenantId: null,
      userId: null, // Would be from session in real app
      action: newIsActive ? "ACTIVATE" : "SUSPEND",
      resource: "TENANT",
      resourceId: tenantId,
      metadata: { subscriptionStatus: newSubscriptionStatus }
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to toggle status" };
  }
}

export async function updateTenantConfigAction(formData: FormData) {
  try {
    const tenantId = formData.get("tenantId") as string;
    const name = formData.get("name") as string;
    const subdomain = formData.get("subdomain") as string;
    const bannerMessage = formData.get("bannerMessage") as string;
    const billingCycle = formData.get("billingCycle") as string;
    
    const maxDoctors = parseInt(formData.get("maxDoctors") as string);
    const hasPharmacy = formData.get("hasPharmacy") === "on";
    const hasLab = formData.get("hasLab") === "on";
    const hasRadiology = formData.get("hasRadiology") === "on";

    if (!tenantId || !name || !subdomain || isNaN(maxDoctors)) {
      throw new Error("Invalid parameters");
    }

    await prisma.withBypassRls(async (tx) => {
      await tx.tenant.update({
        where: { id: tenantId },
        data: { 
          name, 
          subdomain, 
          bannerMessage: bannerMessage || null, 
          billingCycle,
          maxDoctors, 
          hasPharmacy, 
          hasLab, 
          hasRadiology 
        }
      });
    });

    await logAuditAction({
      tenantId: null,
      userId: null,
      action: "UPDATE",
      resource: "TENANT_CONFIG",
      resourceId: tenantId,
      metadata: { name, subdomain, billingCycle, maxDoctors, hasPharmacy, hasLab, hasRadiology }
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update config" };
  }
}

export async function deleteTenantAction(tenantId: string) {
  try {
    await prisma.withBypassRls(async (tx) => {
      await tx.tenant.delete({
        where: { id: tenantId }
      });
    });

    await logAuditAction({
      tenantId: null,
      userId: null,
      action: "DELETE",
      resource: "TENANT",
      resourceId: tenantId,
      metadata: { deleted: true }
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete clinic" };
  }
}

export async function deleteUserAction(userId: string) {
  try {
    await prisma.withBypassRls(async (tx) => {
      await tx.user.delete({
        where: { id: userId }
      });
    });

    await logAuditAction({
      tenantId: null,
      userId: null,
      action: "DELETE",
      resource: "USER",
      resourceId: userId,
      metadata: { deleted: true }
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete user" };
  }
}

export async function createUserAction(formData: FormData) {
  try {
    const tenantId = formData.get("tenantId") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const role = formData.get("role") as string;

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.withBypassRls(async (tx) => {
      await tx.user.create({
        data: {
          tenantId: tenantId || null,
          email,
          passwordHash,
          firstName,
          lastName,
          role
        }
      });
    });

    await logAuditAction({
      tenantId: tenantId || null,
      userId: null,
      action: "CREATE",
      resource: "USER",
      resourceId: email,
      metadata: { role }
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create user" };
  }
}

export async function updateUserAction(formData: FormData) {
  try {
    const userId = formData.get("userId") as string;
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const role = formData.get("role") as string;

    await prisma.withBypassRls(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { firstName, lastName, role }
      });
    });

    await logAuditAction({
      tenantId: null,
      userId: null,
      action: "UPDATE",
      resource: "USER",
      resourceId: userId,
      metadata: { firstName, lastName, role }
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update user" };
  }
}

export async function resetPasswordAction(userId: string, newPassword: string) {
  try {
    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.withBypassRls(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash }
      });
    });

    await logAuditAction({
      tenantId: null,
      userId: null,
      action: "RESET_PASSWORD",
      resource: "USER",
      resourceId: userId,
      metadata: {}
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to reset password" };
  }
}

export async function toggleUserStatusAction(userId: string, currentStatus: boolean) {
  try {
    const newStatus = !currentStatus;

    await prisma.withBypassRls(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { isActive: newStatus }
      });
    });

    await logAuditAction({
      tenantId: null,
      userId: null,
      action: newStatus ? "UNBLOCK" : "BLOCK",
      resource: "USER",
      resourceId: userId,
      metadata: {}
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to toggle user status" };
  }
}
