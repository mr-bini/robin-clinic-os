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

    const existing = await prisma.queueEntry.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Queue entry not found" }, { status: 404 });
    }

    const body = await request.json();
    const { status, doctorId, roomId } = body;

    const now = new Date();
    const updateData: {
      status?: string;
      doctorId?: string | null;
      roomId?: string | null;
      calledAt?: Date;
      startedAt?: Date;
      completedAt?: Date;
      skippedAt?: Date;
    } = {};

    if (status !== undefined) {
      updateData.status = status;
      if (status === "called") updateData.calledAt = now;
      if (status === "in_consultation") updateData.startedAt = now;
      if (status === "completed") updateData.completedAt = now;
      if (status === "skipped") updateData.skippedAt = now;
    }

    if (doctorId !== undefined) updateData.doctorId = doctorId || null;
    if (roomId !== undefined) updateData.roomId = roomId || null;

    const entry = await prisma.queueEntry.update({
      where: { id },
      data: updateData,
      include: {
        patient: {
          select: { id: true, mrn: true, firstName: true, lastName: true, phone: true, age: true, gender: true },
        },
      },
    });

    return NextResponse.json({ entry });
  } catch (error) {
    console.error("Error updating queue entry:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
