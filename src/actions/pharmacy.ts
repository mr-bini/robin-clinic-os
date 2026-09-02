"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function dispensePrescriptionAction(prescriptionId: string) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) throw new Error("Unauthorized");

    await prisma.withTenantContext(tenantId, async (tx) => {
      // 1. Fetch prescription securely
      const prescription = await tx.prescription.findUnique({
        where: { id: prescriptionId },
      });

      if (!prescription) throw new Error("Prescription not found");
      if (prescription.status === "DISPENSED") throw new Error("Prescription already dispensed");

      // 2. Identify the inventory item (assuming medicine name matches inventory name for MVP)
      const item = await tx.inventoryItem.findFirst({
        where: {
          tenantId,
          name: prescription.medicine,
          quantity: { gt: 0 }
        }
      });

      if (!item) {
        throw new Error(`Insufficient inventory for ${prescription.medicine}`);
      }

      // 3. Atomic decrement
      const updatedItem = await tx.inventoryItem.update({
        where: { id: item.id },
        data: {
          quantity: {
            decrement: 1 // Assuming 1 unit per dispense for MVP
          }
        }
      });

      // Transaction rollback protection if inventory drops below zero due to concurrency
      if (updatedItem.quantity < 0) {
        throw new Error("Inventory dropped below zero unexpectedly. Dispense failed.");
      }

      // 4. Mark as Dispensed
      await tx.prescription.update({
        where: { id: prescription.id },
        data: { status: "DISPENSED" }
      });
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to dispense prescription" };
  }
}
