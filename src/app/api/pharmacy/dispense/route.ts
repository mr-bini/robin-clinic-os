import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
    const { patientId, items, dispensedBy } = body;

    if (!patientId || !items?.length || !dispensedBy) {
      return NextResponse.json(
        { error: "Patient, items, and dispensedBy are required" },
        { status: 400 }
      );
    }

    const dispenseResults = [];

    for (const item of items) {
      const stockItem = await prisma.stockItem.findFirst({
        where: { id: item.stockItemId, tenantId: tenant.id },
        include: { medication: { select: { name: true } } },
      });

      if (!stockItem) {
        return NextResponse.json(
          { error: `Stock item not found: ${item.stockItemId}` },
          { status: 404 }
        );
      }

      if (stockItem.quantity < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${stockItem.medication.name}. Available: ${stockItem.quantity}, Requested: ${item.quantity}` },
          { status: 400 }
        );
      }

      await prisma.stockItem.update({
        where: { id: item.stockItemId },
        data: { quantity: { decrement: item.quantity } },
      });

      await prisma.stockMovement.create({
        data: {
          tenantId: tenant.id,
          stockItemId: item.stockItemId,
          type: "dispensed",
          quantity: item.quantity,
          reference: patientId,
          notes: `Dispensed to patient ${patientId}`,
          createdBy: dispensedBy,
        },
      });

      dispenseResults.push({
        stockItemId: item.stockItemId,
        name: stockItem.medication.name,
        quantity: item.quantity,
      });
    }

    return NextResponse.json({
      message: "Medications dispensed successfully",
      dispensed: dispenseResults,
    }, { status: 201 });
  } catch (error) {
    console.error("Error dispensing medications:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
