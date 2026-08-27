import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const subdomain = request.headers.get("x-tenant-subdomain");
    if (!subdomain) {
      return NextResponse.json({ error: "Tenant context required" }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { subdomain },
      select: { id: true },
    });
    if (!tenant) {
      return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
    }

    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const body = await request.json();
    const { amount, method, reference, notes, createdBy } = body;

    if (!amount || !method || !createdBy) {
      return NextResponse.json(
        { error: "Amount, method, and creator are required" },
        { status: 400 }
      );
    }

    const paymentAmount = parseFloat(amount);

    const payment = await prisma.payment.create({
      data: {
        tenantId: tenant.id,
        invoiceId: id,
        amount: paymentAmount,
        method,
        reference: reference || null,
        notes: notes || null,
        createdBy,
        status: method === "cash" ? "completed" : "pending_verification",
      },
    });

    const newPaidAmount = Number(invoice.paidAmount) + paymentAmount;
    const newDueAmount = Number(invoice.total) - newPaidAmount;

    await prisma.invoice.update({
      where: { id },
      data: {
        paidAmount: newPaidAmount,
        dueAmount: Math.max(0, newDueAmount),
        status: newDueAmount <= 0 ? "paid" : newPaidAmount > 0 ? "partial" : invoice.status,
      },
    });

    return NextResponse.json({ payment }, { status: 201 });
  } catch (error) {
    console.error("Error creating payment:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
