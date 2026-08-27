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

    const order = await prisma.labOrder.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!order) {
      return NextResponse.json({ error: "Lab order not found" }, { status: 404 });
    }

    const body = await request.json();
    const { results } = body;

    if (!results || !Array.isArray(results) || results.length === 0) {
      return NextResponse.json({ error: "Results are required" }, { status: 400 });
    }

    const createdResults = await Promise.all(
      results.map((result: {
        value?: string;
        numericValue?: number;
        unit?: string;
        referenceRange?: string;
        isAbnormal?: boolean;
        isCritical?: boolean;
        notes?: string;
      }) =>
        prisma.labResult.create({
          data: {
            tenantId: tenant.id,
            labOrderId: id,
            value: result.value || null,
            numericValue: result.numericValue || null,
            unit: result.unit || null,
            referenceRange: result.referenceRange || null,
            isAbnormal: result.isAbnormal || false,
            isCritical: result.isCritical || false,
            notes: result.notes || null,
            status: "draft",
          },
        })
      )
    );

    await prisma.labOrder.update({
      where: { id },
      data: { status: "processing" },
    });

    return NextResponse.json({ results: createdResults }, { status: 201 });
  } catch (error) {
    console.error("Error entering lab results:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
