import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");

    let whereClause: any = {};
    if (statusParam === "issued") whereClause.status = "UNPAID";
    if (statusParam === "paid") whereClause.status = "PAID";
    if (statusParam === "cancelled") whereClause.status = "CANCELLED";

    const dbInvoices = await prisma.withTenantContext(tenantId, async (tx) => {
      return tx.invoice.findMany({
        where: Object.keys(whereClause).length > 0 ? whereClause : undefined,
        include: {
          visit: {
            include: {
              patient: true
            }
          },
          payments: true
        },
        orderBy: { createdAt: "desc" }
      });
    });

    const formattedInvoices = dbInvoices.map((inv) => {
      const totalAmount = Number(inv.amount);
      const paidAmount = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const dueAmount = totalAmount - paidAmount;

      let uiStatus = "issued";
      if (inv.status === "PAID") uiStatus = "paid";
      else if (inv.status === "CANCELLED") uiStatus = "cancelled";
      else if (paidAmount > 0 && dueAmount > 0) uiStatus = "partial";

      return {
        id: inv.id,
        invoiceNumber: `INV-${inv.id.split("-")[0].toUpperCase()}`,
        subtotal: totalAmount,
        discount: 0,
        total: totalAmount,
        paidAmount: paidAmount,
        dueAmount: Math.max(0, dueAmount),
        status: uiStatus,
        notes: null,
        createdAt: inv.createdAt.toISOString(),
        patient: {
          id: inv.visit.patient.id,
          mrn: inv.visit.patient.mrn,
          firstName: inv.visit.patient.firstName,
          lastName: inv.visit.patient.lastName,
        },
        items: [
          {
            id: `item-${inv.id}`,
            description: "Clinical Services / Registration",
            quantity: 1,
            unitPrice: totalAmount,
            total: totalAmount,
          }
        ],
        payments: inv.payments.map(p => ({
          id: p.id,
          amount: Number(p.amount),
          method: p.method,
          status: "completed",
          createdAt: p.createdAt.toISOString(),
        }))
      };
    });

    return NextResponse.json({ invoices: formattedInvoices });
  } catch (error: any) {
    console.error("Billing Invoices GET API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
