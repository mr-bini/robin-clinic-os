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
    const statusParam = searchParams.get("status") || "waiting";

    // Map UI statuses to DB statuses
    // UI expects: 'waiting' -> WAITING, 'called' -> CALLED, etc.
    let dbStatus = "WAITING";
    if (statusParam === "called") dbStatus = "CALLED";
    else if (statusParam === "in_consultation") dbStatus = "IN_CONSULTATION";

    const [rawQueue, queueStats] = await prisma.withTenantContext(tenantId, async (tx) => {
      // For IN_CONSULTATION, we might actually need to look at Visit status
      // But let's assume it maps to Queue status for now based on the model
      const q = await tx.queue.findMany({
        where: { status: dbStatus },
        include: {
          visit: {
            include: {
              patient: true
            }
          }
        },
        orderBy: { createdAt: "asc" }
      });

      const stats = await tx.queue.groupBy({
        by: ['status'],
        _count: {
          id: true,
        },
      });

      return [q, stats];
    });

    const entries = rawQueue.map((q, index) => ({
      id: q.id,
      position: index + 1,
      tokenNumber: q.queueNumber,
      status: q.status.toLowerCase(),
      priority: "normal",
      checkedInAt: q.visit.createdAt.toISOString(),
      calledAt: q.status === "CALLED" ? q.updatedAt.toISOString() : null,
      startedAt: q.status === "IN_CONSULTATION" ? q.updatedAt.toISOString() : null,
      patient: {
        id: q.visit.patient.id,
        mrn: q.visit.patient.mrn,
        firstName: q.visit.patient.firstName,
        lastName: q.visit.patient.lastName,
        phone: q.visit.patient.phone,
        age: q.visit.patient.dob ? new Date().getFullYear() - q.visit.patient.dob.getFullYear() : null,
        gender: q.visit.patient.gender,
      },
      appointment: null,
    }));

    const formattedStats = queueStats.map(s => ({
      status: s.status.toLowerCase(),
      _count: { id: s._count.id }
    }));

    return NextResponse.json({ entries, stats: formattedStats });
  } catch (error: any) {
    console.error("Queue GET API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
