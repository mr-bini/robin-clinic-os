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
    const status = searchParams.get("status") || "waiting";
    const doctorId = searchParams.get("doctorId");

    const where: {
      tenantId: string;
      status?: string;
      doctorId?: string;
    } = { tenantId: tenant.id };

    if (status !== "all") where.status = status;
    if (doctorId) where.doctorId = doctorId;

    const entries = await prisma.queueEntry.findMany({
      where,
      orderBy: { position: "asc" },
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true, phone: true, age: true, gender: true },
        },
        appointment: {
          select: { id: true, type: true, appointmentDate: true },
        },
      },
    });

    const stats = await prisma.queueEntry.groupBy({
      by: ["status"],
      where: { tenantId: tenant.id },
      _count: { id: true },
    });

    return NextResponse.json({ entries, stats });
  } catch (error) {
    console.error("Error fetching queue:", error);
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
    const { patientId, appointmentId, doctorId, departmentId, roomId, priority } = body;

    if (!patientId) {
      return NextResponse.json({ error: "Patient is required" }, { status: 400 });
    }

    const patient = await prisma.patient.findFirst({
      where: { id: patientId, tenantId: tenant.id },
    });
    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const lastEntry = await prisma.queueEntry.findFirst({
      where: {
        tenantId: tenant.id,
        createdAt: { gte: today, lt: tomorrow },
      },
      orderBy: { position: "desc" },
      select: { position: true, tokenNumber: true },
    });

    const nextPosition = (lastEntry?.position || 0) + 1;
    const tokenNumber = `T${String(nextPosition).padStart(3, "0")}`;

    const entry = await prisma.queueEntry.create({
      data: {
        tenantId: tenant.id,
        patientId,
        appointmentId: appointmentId || null,
        doctorId: doctorId || null,
        departmentId: departmentId || null,
        roomId: roomId || null,
        position: nextPosition,
        tokenNumber,
        status: "waiting",
        priority: priority || "normal",
      },
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true, phone: true, age: true, gender: true },
        },
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("Error creating queue entry:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
