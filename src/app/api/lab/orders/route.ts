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
    const status = searchParams.get("status") || "ordered";
    const patientId = searchParams.get("patientId");

    const where: {
      tenantId: string;
      status?: string;
      patientId?: string;
    } = { tenantId: tenant.id };

    if (status !== "all") where.status = status;
    if (patientId) where.patientId = patientId;

    const orders = await prisma.labOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true, age: true, gender: true },
        },
        doctor: {
          select: { id: true, firstName: true, lastName: true },
        },
        labTest: {
          select: { id: true, name: true, code: true, category: true, sampleType: true, unit: true, referenceRange: true },
        },
        results: true,
      },
    });

    const stats = await prisma.labOrder.groupBy({
      by: ["status"],
      where: { tenantId: tenant.id },
      _count: { id: true },
    });

    return NextResponse.json({ orders, stats });
  } catch (error) {
    console.error("Error fetching lab orders:", error);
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
    const { encounterId, patientId, doctorId, labTestId, priority, clinicalInfo } = body;

    if (!patientId || !doctorId || !labTestId) {
      return NextResponse.json(
        { error: "Patient, doctor, and test are required" },
        { status: 400 }
      );
    }

    const order = await prisma.labOrder.create({
      data: {
        tenantId: tenant.id,
        encounterId: encounterId || null,
        patientId,
        doctorId,
        labTestId,
        priority: priority || "routine",
        clinicalInfo: clinicalInfo || null,
        status: "ordered",
      },
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true },
        },
        labTest: {
          select: { name: true, code: true },
        },
      },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Error creating lab order:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
