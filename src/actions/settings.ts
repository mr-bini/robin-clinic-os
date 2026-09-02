"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function addServiceAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.tenantId || !session?.user?.id) throw new Error("Unauthorized");
  
  const tenantId = session.user.tenantId;
  const userId = session.user.id;
  
  const name = formData.get("name") as string;
  const price = formData.get("price") as string;

  if (!name || !price) {
    throw new Error("Name and price are required");
  }

  const parsedPrice = parseFloat(price);
  if (isNaN(parsedPrice) || parsedPrice < 0) {
    throw new Error("Invalid price");
  }

  await prisma.withTenantContext(tenantId, async (tx) => {
    const service = await tx.service.create({
      data: {
        tenantId,
        name,
        price: parsedPrice, // Prisma will cast JS number to Decimal automatically
        isActive: true,
      }
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        userId,
        action: "CREATE_SERVICE",
        resource: "Service",
        resourceId: service.id,
        metadata: { name: service.name, price: parsedPrice },
      }
    });
  });

  revalidatePath("/settings/services");
}

export async function toggleServiceStatusAction(serviceId: string, currentStatus: boolean) {
  const session = await auth();
  if (!session?.user?.tenantId || !session?.user?.id) throw new Error("Unauthorized");
  
  const tenantId = session.user.tenantId;
  const userId = session.user.id;

  await prisma.withTenantContext(tenantId, async (tx) => {
    const service = await tx.service.update({
      where: { id: serviceId, tenantId },
      data: { isActive: !currentStatus }
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        userId,
        action: "UPDATE_SERVICE",
        resource: "Service",
        resourceId: service.id,
        metadata: { field: "isActive", oldValue: currentStatus, newValue: !currentStatus },
      }
    });
  });

  revalidatePath("/settings/services");
}
