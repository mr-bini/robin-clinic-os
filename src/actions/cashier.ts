"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAuditAction } from "@/lib/audit";

const ProcessPaymentSchema = z.object({
  invoiceId: z.string().uuid(),
  visitId: z.string().uuid(),
  amountReceived: z.number().positive(),
  paymentMethod: z.enum(["CASH", "TRANSFER", "TELEBIRR"]),
  reference: z.string().optional(),
});

export async function processPaymentAction(formData: FormData) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    const cashierId = session?.user?.id;

    if (!tenantId || !cashierId) {
      throw new Error("Unauthorized");
    }

    const rawData = {
      invoiceId: formData.get("invoiceId") as string,
      visitId: formData.get("visitId") as string,
      amountReceived: parseFloat(formData.get("amountReceived") as string),
      paymentMethod: formData.get("paymentMethod") as string,
      reference: formData.get("reference") as string || undefined,
    };

    const validatedData = ProcessPaymentSchema.parse(rawData);

    await prisma.withTenantContext(tenantId, async (tx) => {
      // Fetch the invoice to verify amount and status
      const invoice = await tx.invoice.findUnique({
        where: { id: validatedData.invoiceId },
      });

      if (!invoice) throw new Error("Invoice not found");
      if (invoice.status === "PAID") throw new Error("Invoice is already paid");
      
      const requiredAmount = parseFloat(invoice.amount.toString());
      if (validatedData.amountReceived < requiredAmount) {
        throw new Error("Insufficient payment amount");
      }

      // 1. Create the Payment record (append-only)
      await tx.payment.create({
        data: {
          tenantId,
          invoiceId: invoice.id,
          amount: validatedData.amountReceived, 
          method: validatedData.paymentMethod,
          reference: validatedData.reference,
          cashierId: cashierId,
        }
      });

      // 2. Mark the Invoice as PAID
      await tx.invoice.update({
        where: { id: invoice.id },
        data: { status: "PAID" }
      });

      // 3. Update the Visit status to WAITING
      await tx.visit.update({
        where: { id: validatedData.visitId },
        data: { status: "WAITING" }
      });

      // 4. Generate a Queue record for the Doctor's dashboard
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const queueCount = await tx.queue.count({
        where: {
          tenantId,
          createdAt: { gte: today }
        }
      });
      
      const queueNumber = `A-${(queueCount + 1).toString().padStart(3, "0")}`;
      
      await tx.queue.create({
        data: {
          tenantId,
          visitId: validatedData.visitId,
          queueNumber,
          status: "WAITING"
        }
      });
      
      // Store IDs for audit logging outside transaction block if preferred, 
      // but since we are using withBypassRls in audit it's safe to await here or after
      // Let's do it right before the tx ends so it's close to logic
    });

    await logAuditAction({
      tenantId,
      userId: cashierId,
      action: "UPDATE",
      resource: "PAYMENT",
      resourceId: validatedData.invoiceId,
      metadata: { 
        amountReceived: validatedData.amountReceived, 
        method: validatedData.paymentMethod 
      }
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return { success: false, error: (error as any).errors[0].message };
    }
    return { success: false, error: error.message || "Failed to process payment" };
  }
}
