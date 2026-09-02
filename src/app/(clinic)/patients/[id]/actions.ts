"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createVisitAction(patientId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  
  const tenantId = session.user.tenantId;
  
  await prisma.withBypassRls(async (tx) => {
    const visit = await tx.visit.create({
      data: {
        tenantId,
        patientId,
        status: "PENDING_PAYMENT",
      }
    });

    // Queue registration fee
    await tx.invoice.create({
      data: {
        tenantId,
        visitId: visit.id,
        amount: 250.00, // standard registration fee
        status: "UNPAID"
      }
    });
  });

  revalidatePath(`/patients/${patientId}`);
}
