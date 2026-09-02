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
    const type = searchParams.get("type");

    if (type === "overview") {
      const data = await prisma.withTenantContext(tenantId, async (tx) => {
        const totalPatients = await tx.patient.count();
        
        const currentMonth = new Date();
        currentMonth.setDate(1);
        currentMonth.setHours(0, 0, 0, 0);

        const revenueResult = await tx.payment.aggregate({
          _sum: { amount: true },
          where: { createdAt: { gte: currentMonth } }
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayAppointments = await tx.visit.count({
          where: { createdAt: { gte: today } }
        });

        const pendingQueue = await tx.queue.count({
          where: { status: "WAITING" }
        });

        const unpaidInvoices = await tx.invoice.count({
          where: { status: "UNPAID" }
        });

        const pendingLabOrders = await tx.labOrder.count({
          where: { status: "ORDERED" }
        });

        const activePrescriptions = await tx.prescription.count({
          where: { status: "PENDING" }
        });

        return {
          totalPatients,
          todayAppointments,
          pendingQueue,
          monthlyRevenue: Number(revenueResult._sum.amount || 0),
          unpaidInvoices,
          pendingLabOrders,
          activePrescriptions
        };
      });

      return NextResponse.json({ overview: data });
    }

    return NextResponse.json({ error: "Invalid report type" }, { status: 400 });
  } catch (error: any) {
    console.error("Reports API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
