import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    const cashierId = session?.user?.id;

    if (!tenantId || !cashierId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: invoiceId } = await params;
    const body = await request.json();
    const { amount, method } = body;

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json({ error: "Valid amount is required" }, { status: 400 });
    }

    if (!method) {
      return NextResponse.json({ error: "Payment method is required" }, { status: 400 });
    }

    const paymentAmount = Number(amount);

    const payment = await prisma.withTenantContext(tenantId, async (tx) => {
      // 1. Fetch the invoice to check current due
      const invoice = await tx.invoice.findUnique({
        where: { id: invoiceId },
        include: { payments: true }
      });

      if (!invoice) throw new Error("Invoice not found");

      const totalAmount = Number(invoice.amount);
      const paidAmount = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const dueAmount = totalAmount - paidAmount;

      if (paymentAmount > dueAmount) {
        throw new Error(`Payment amount (${paymentAmount}) exceeds due amount (${dueAmount})`);
      }

      // 2. Create the payment record
      const newPayment = await tx.payment.create({
        data: {
          tenantId,
          invoiceId,
          cashierId,
          amount: paymentAmount,
          method: method.toUpperCase(),
        }
      });

      // 3. Update Invoice Status if fully paid
      if (paidAmount + paymentAmount >= totalAmount) {
        await tx.invoice.update({
          where: { id: invoiceId },
          data: { status: "PAID" }
        });

        // 4. Also update the Patient Queue if they were stuck on PENDING_PAYMENT
        // We find the visit
        const visit = await tx.visit.findUnique({ where: { id: invoice.visitId } });
        if (visit && visit.status === "PENDING_PAYMENT") {
           await tx.visit.update({
             where: { id: visit.id },
             data: { status: "WAITING" }
           });
           
           // If they don't have a queue entry yet, create one
           const queue = await tx.queue.findUnique({ where: { visitId: visit.id } });
           if (!queue) {
             await tx.queue.create({
               data: {
                 tenantId,
                 visitId: visit.id,
                 queueNumber: `Q-${Math.floor(1000 + Math.random() * 9000)}`,
                 status: "WAITING",
               }
             });
           } else {
             await tx.queue.update({
               where: { id: queue.id },
               data: { status: "WAITING" }
             });
           }
        }
      }

      // 5. Audit Log
      await tx.auditLog.create({
        data: {
          tenantId,
          userId: cashierId,
          action: "PROCESS_PAYMENT",
          resource: "Payment",
          resourceId: newPayment.id,
          metadata: { invoiceId, amount: paymentAmount, method }
        }
      });

      return newPayment;
    });

    return NextResponse.json({ success: true, payment });
  } catch (error: any) {
    console.error("Billing Payment POST API Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
