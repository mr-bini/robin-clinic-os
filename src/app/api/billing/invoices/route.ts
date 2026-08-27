import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "";
    const patientId = searchParams.get("patientId") || "";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const skip = (page - 1) * limit;

    const where: {
      tenantId: string;
      status?: string;
      patientId?: string;
    } = { tenantId: tenant.id };

    if (status) where.status = status;
    if (patientId) where.patientId = patientId;

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          patient: {
            select: { id: true, mrn: true, firstName: true, lastName: true },
          },
          items: true,
          payments: {
            orderBy: { createdAt: "desc" },
            select: { id: true, amount: true, method: true, status: true, createdAt: true },
          },
        },
      }),
      prisma.invoice.count({ where }),
    ]);

    return NextResponse.json({
      invoices,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const subdomain = request.headers.get("x-tenant-subdomain");
    if (!subdomain) {
      return NextResponse.json({ error: "Tenant context required" }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { subdomain },
      select: { id: true, slug: true },
    });
    if (!tenant) {
      return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
    }

    const body = await request.json();
    const { patientId, items, notes, discount } = body;

    if (!patientId || !items?.length) {
      return NextResponse.json(
        { error: "Patient and at least one item are required" },
        { status: 400 }
      );
    }

    const lastInvoice = await prisma.invoice.findFirst({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: "desc" },
      select: { invoiceNumber: true },
    });

    let nextNum = 1;
    if (lastInvoice) {
      const parts = lastInvoice.invoiceNumber.split("-");
      const last = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(last)) nextNum = last + 1;
    }
    const invoiceNumber = `${tenant.slug.toUpperCase().slice(0, 4)}-INV-${String(nextNum).padStart(5, "0")}`;

    const subtotal = items.reduce(
      (sum: number, item: { quantity: number; unitPrice: number }) =>
        sum + item.quantity * item.unitPrice,
      0
    );
    const discountAmount = discount ? parseFloat(discount) : 0;
    const total = subtotal - discountAmount;

    const invoice = await prisma.invoice.create({
      data: {
        tenantId: tenant.id,
        patientId,
        invoiceNumber,
        subtotal,
        discount: discountAmount,
        total,
        dueAmount: total,
        notes: notes || null,
        status: "issued",
        items: {
          create: items.map((item: {
            serviceId?: string;
            description: string;
            quantity: number;
            unitPrice: number;
          }) => ({
            serviceId: item.serviceId || null,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.quantity * item.unitPrice,
          })),
        },
      },
      include: {
        items: true,
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true },
        },
      },
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    console.error("Error creating invoice:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
