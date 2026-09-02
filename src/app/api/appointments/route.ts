import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get("date");
    const statusStr = searchParams.get("status");

    let whereClause: any = {};

    if (dateStr) {
      const startOfDay = new Date(dateStr);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(dateStr);
      endOfDay.setHours(23, 59, 59, 999);

      whereClause.appointmentDate = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    if (statusStr) {
      whereClause.status = statusStr;
    }

    const appointments = await prisma.withTenantContext(tenantId, async (tx) => {
      return tx.appointment.findMany({
        where: whereClause,
        include: {
          patient: {
            select: { id: true, mrn: true, firstName: true, lastName: true, phone: true }
          },
          doctor: {
            select: { id: true, firstName: true, lastName: true }
          }
        },
        orderBy: { appointmentDate: "asc" },
      });
    });

    return NextResponse.json({ appointments });
  } catch (error: any) {
    console.error("Appointments GET API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    if (!data.appointmentDate) {
      return NextResponse.json({ error: "Appointment date is required" }, { status: 400 });
    }

    const combinedDate = new Date(data.appointmentDate);
    if (isNaN(combinedDate.getTime())) {
      return NextResponse.json({ error: "Invalid appointment date format" }, { status: 400 });
    }

    const appointment = await prisma.withTenantContext(tenantId, async (tx) => {
      return tx.appointment.create({
        data: {
          tenantId,
          patientId: data.patientId,
          doctorId: data.doctorId || null,
          appointmentDate: combinedDate,
          duration: data.duration ? parseInt(data.duration) : 30,
          type: data.type || "consultation",
          notes: data.notes || null,
          status: "scheduled",
        }
      });
    });

    return NextResponse.json({ success: true, appointment }, { status: 201 });
  } catch (error: any) {
    console.error("Appointments POST API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
