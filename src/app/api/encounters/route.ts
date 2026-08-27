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
    const {
      patientId,
      doctorId,
      appointmentId,
      chiefComplaint,
      vitals,
      subjective,
      objective,
      assessment,
      plan,
      diagnosis,
      notes,
    } = body;

    if (!patientId || !doctorId) {
      return NextResponse.json(
        { error: "Patient and doctor are required" },
        { status: 400 }
      );
    }

    const encounter = await prisma.encounter.create({
      data: {
        tenantId: tenant.id,
        patientId,
        doctorId,
        appointmentId: appointmentId || null,
        chiefComplaint: chiefComplaint || null,
        vitals: vitals || null,
        subjective: subjective || null,
        objective: objective || null,
        assessment: assessment || null,
        plan: plan || null,
        diagnosis: diagnosis || null,
        notes: notes || null,
        status: "in_progress",
      },
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true },
        },
      },
    });

    return NextResponse.json({ encounter }, { status: 201 });
  } catch (error) {
    console.error("Error creating encounter:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
