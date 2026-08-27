import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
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

    const existing = await prisma.labOrder.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Lab order not found" }, { status: 404 });
    }

    const body = await request.json();
    const { status, collectedBy } = body;

    const now = new Date();
    const updateData: {
      status?: string;
      collectedBy?: string;
      collectedAt?: Date;
    } = {};

    if (status !== undefined) {
      updateData.status = status;
      if (status === "collected") {
        updateData.collectedAt = now;
        if (collectedBy) updateData.collectedBy = collectedBy;
      }
    }

    const order = await prisma.labOrder.update({
      where: { id },
      data: updateData,
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true },
        },
        labTest: {
          select: { name: true, code: true },
        },
      },
    });

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Error updating lab order:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
