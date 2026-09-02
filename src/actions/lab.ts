"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

const EnterResultSchema = z.object({
  labOrderId: z.string().uuid(),
  resultValue: z.string().min(1, "Result value required"),
});

export async function enterLabResultAction(formData: FormData) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) throw new Error("Unauthorized");

    const rawData = Object.fromEntries(formData.entries());
    const validated = EnterResultSchema.parse(rawData);

    await prisma.withTenantContext(tenantId, async (tx) => {
      await tx.labResult.create({
        data: {
          tenantId,
          labOrderId: validated.labOrderId,
          resultValue: validated.resultValue,
          status: "DRAFT"
        }
      });
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to enter result" };
  }
}

export async function verifyLabResultAction(labResultId: string) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    const userId = session?.user?.id;

    if (!tenantId || !userId) throw new Error("Unauthorized");

    await prisma.withTenantContext(tenantId, async (tx) => {
      await tx.labResult.update({
        where: { id: labResultId },
        data: {
          status: "VERIFIED",
          verifiedById: userId,
        }
      });
      
      const result = await tx.labResult.findUnique({ where: { id: labResultId } });
      if (result) {
        await tx.labOrder.update({
          where: { id: result.labOrderId },
          data: { status: "COMPLETED" }
        });
      }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to verify result" };
  }
}
