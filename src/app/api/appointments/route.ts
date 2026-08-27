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
    const date = searchParams.get("date");
    const doctorId = searchParams.get("doctorId");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const skip = (page - 1) * limit;

    const where: {
      tenantId: string;
      appointmentDate?: { gte: Date; lt: Date };
      doctorId?: string;
      status?: string;
    } = { tenantId: tenant.id };

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      where.appointmentDate = { gte: start, lt: end };
    }

    if (doctorId) where.doctorId = doctorId;
    if (status) where.status = status;

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        orderBy: { appointmentDate: "asc" },
        skip,
        take: limit,
        include: {
          patient: {
            select: { id: true, mrn: true, firstName: true, lastName: true, phone: true },
          },
          doctor: {
            select: { id: true, firstName: true, lastName: true },
          },
          room: {
            select: { id: true, name: true },
          },
        },
      }),
      prisma.appointment.count({ where }),
    ]);

    return NextResponse.json({
      appointments,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Error fetching appointments:", error);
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
    const { patientId, doctorId, departmentId, roomId, appointmentDate, duration, type, notes } = body;

    if (!patientId || !appointmentDate) {
      return NextResponse.json(
        { error: "Patient and appointment date are required" },
        { status: 400 }
      );
    }

    const patient = await prisma.patient.findFirst({
      where: { id: patientId, tenantId: tenant.id },
    });
    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    if (doctorId) {
      const doctor = await prisma.user.findFirst({
        where: { id: doctorId, tenantId: tenant.id },
      });
      if (!doctor) {
        return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
      }
    }

    const appointment = await prisma.appointment.create({
      data: {
        tenantId: tenant.id,
        patientId,
        doctorId: doctorId || null,
        departmentId: departmentId || null,
        roomId: roomId || null,
        appointmentDate: new Date(appointmentDate),
        duration: duration ? parseInt(duration, 10) : 30,
        type: type || null,
        notes: notes || null,
        status: "scheduled",
      },
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true },
        },
        doctor: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    console.error("Error creating appointment:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
