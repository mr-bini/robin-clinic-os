import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    // Map UI status back to DB Status
    let dbStatus = "WAITING";
    if (status === "called") dbStatus = "CALLED";
    else if (status === "in_consultation") dbStatus = "IN_CONSULTATION";
    else if (status === "completed") dbStatus = "COMPLETED";
    
    // Sometimes the frontend might send raw DB statuses if not careful
    if (["WAITING", "CALLED", "IN_CONSULTATION", "COMPLETED"].includes(status.toUpperCase())) {
      dbStatus = status.toUpperCase();
    }

    const updatedQueue = await prisma.withTenantContext(tenantId, async (tx) => {
      const q = await tx.queue.update({
        where: { id },
        data: { status: dbStatus }
      });

      // If we mark queue as IN_CONSULTATION or COMPLETED, we should probably update Visit status too
      if (dbStatus === "IN_CONSULTATION" || dbStatus === "COMPLETED") {
         await tx.visit.update({
           where: { id: q.visitId },
           data: { status: dbStatus }
         });
      }

      return q;
    });

    return NextResponse.json({ queue: updatedQueue });
  } catch (error: any) {
    console.error("Queue PATCH API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
