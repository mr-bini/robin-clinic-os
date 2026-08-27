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

    const existing = await prisma.encounter.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Encounter not found" }, { status: 404 });
    }

    const body = await request.json();
    const {
      chiefComplaint,
      vitals,
      subjective,
      objective,
      assessment,
      plan,
      diagnosis,
      notes,
      status,
    } = body;

    const encounter = await prisma.encounter.update({
      where: { id },
      data: {
        ...(chiefComplaint !== undefined && { chiefComplaint }),
        ...(vitals !== undefined && { vitals }),
        ...(subjective !== undefined && { subjective }),
        ...(objective !== undefined && { objective }),
        ...(assessment !== undefined && { assessment }),
        ...(plan !== undefined && { plan }),
        ...(diagnosis !== undefined && { diagnosis }),
        ...(notes !== undefined && { notes }),
        ...(status !== undefined && { status }),
      },
    });

    return NextResponse.json({ encounter });
  } catch (error) {
    console.error("Error updating encounter:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(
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

    const encounter = await prisma.encounter.findFirst({
      where: { id, tenantId: tenant.id },
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true, age: true, gender: true, phone: true },
        },
        doctor: {
          select: { id: true, firstName: true, lastName: true },
        },
        prescriptions: {
          include: {
            items: true,
          },
        },
        labOrders: {
          include: {
            labTest: { select: { name: true, code: true } },
          },
        },
      },
    });

    if (!encounter) {
      return NextResponse.json({ error: "Encounter not found" }, { status: 404 });
    }

    return NextResponse.json({ encounter });
  } catch (error) {
    console.error("Error fetching encounter:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
