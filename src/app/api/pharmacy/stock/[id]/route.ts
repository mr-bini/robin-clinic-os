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
    const medicationId = searchParams.get("medicationId");

    const where: {
      tenantId: string;
      medicationId?: string;
    } = { tenantId: tenant.id };

    if (medicationId) where.medicationId = medicationId;

    const stockItems = await prisma.stockItem.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        medication: {
          select: { id: true, name: true, form: true, strength: true, unit: true },
        },
        supplier: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json({ stockItems });
  } catch (error) {
    console.error("Error fetching stock items:", error);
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
      select: { id: true },
    });
    if (!tenant) {
      return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
    }

    const body = await request.json();
    const { medicationId, supplierId, batchNumber, quantity, unitPrice, salePrice, expiryDate } = body;

    if (!medicationId || !quantity) {
      return NextResponse.json(
        { error: "Medication and quantity are required" },
        { status: 400 }
      );
    }

    const stockItem = await prisma.stockItem.create({
      data: {
        tenantId: tenant.id,
        medicationId,
        supplierId: supplierId || null,
        batchNumber: batchNumber || null,
        quantity: parseInt(quantity, 10),
        unitPrice: parseFloat(unitPrice) || 0,
        salePrice: salePrice ? parseFloat(salePrice) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
      },
      include: {
        medication: {
          select: { id: true, name: true, form: true, strength: true, unit: true },
        },
      },
    });

    await prisma.stockMovement.create({
      data: {
        tenantId: tenant.id,
        stockItemId: stockItem.id,
        type: "purchase",
        quantity: parseInt(quantity, 10),
        reference: batchNumber || null,
        notes: "Initial stock entry",
      },
    });

    return NextResponse.json({ stockItem }, { status: 201 });
  } catch (error) {
    console.error("Error creating stock item:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
