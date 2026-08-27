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
    const { encounterId, patientId, doctorId, notes, items } = body;

    if (!encounterId || !patientId || !doctorId || !items?.length) {
      return NextResponse.json(
        { error: "Encounter, patient, doctor, and at least one medication are required" },
        { status: 400 }
      );
    }

    const prescription = await prisma.prescription.create({
      data: {
        tenantId: tenant.id,
        encounterId,
        patientId,
        doctorId,
        notes: notes || null,
        items: {
          create: items.map((item: {
            medicationName: string;
            strength?: string;
            dose?: string;
            frequency?: string;
            duration?: string;
            instructions?: string;
            quantity?: number;
          }) => ({
            medicationName: item.medicationName,
            strength: item.strength || null,
            dose: item.dose || null,
            frequency: item.frequency || null,
            duration: item.duration || null,
            instructions: item.instructions || null,
            quantity: item.quantity || null,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json({ prescription }, { status: 201 });
  } catch (error) {
    console.error("Error creating prescription:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
