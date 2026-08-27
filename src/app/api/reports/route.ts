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
    const type = searchParams.get("type") || "overview";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    const tenantId = tenant.id;

    switch (type) {
      case "overview": {
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const [
          totalPatients,
          todayAppointments,
          weeklyAppointments,
          monthlyAppointments,
          totalEncounters,
          pendingQueue,
          pendingLabOrders,
          activePrescriptions,
          monthlyRevenue,
          totalInvoices,
          unpaidInvoices,
        ] = await Promise.all([
          prisma.patient.count({ where: { tenantId, isActive: true } }),
          prisma.appointment.count({ where: { tenantId, appointmentDate: { gte: startOfDay } } }),
          prisma.appointment.count({ where: { tenantId, appointmentDate: { gte: startOfWeek } } }),
          prisma.appointment.count({ where: { tenantId, appointmentDate: { gte: startOfMonth } } }),
          prisma.encounter.count({ where: { tenantId } }),
          prisma.queueEntry.count({ where: { tenantId, status: { in: ["waiting", "called"] } } }),
          prisma.labOrder.count({ where: { tenantId, status: { in: ["ordered", "collected"] } } }),
          prisma.prescription.count({ where: { tenantId, status: "active" } }),
          prisma.payment.aggregate({
            where: { tenantId, status: "completed", createdAt: dateFilter.gte ? dateFilter : undefined },
            _sum: { amount: true },
          }),
          prisma.invoice.count({ where: { tenantId } }),
          prisma.invoice.count({ where: { tenantId, status: { in: ["issued", "partial"] } } }),
        ]);

        return NextResponse.json({
          overview: {
            totalPatients,
            todayAppointments,
            weeklyAppointments,
            monthlyAppointments,
            totalEncounters,
            pendingQueue,
            pendingLabOrders,
            activePrescriptions,
            monthlyRevenue: Number(monthlyRevenue._sum.amount || 0),
            totalInvoices,
            unpaidInvoices,
          },
        });
      }

      case "patients": {
        const where: {
          tenantId: string;
          createdAt?: { gte?: Date; lte?: Date };
        } = { tenantId };
        if (startDate || endDate) where.createdAt = dateFilter;

        const [totalByGender, recentPatients, topDoctors] = await Promise.all([
          prisma.patient.groupBy({
            by: ["gender"],
            where: { tenantId },
            _count: { id: true },
          }),
          prisma.patient.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: 10,
            select: {
              id: true, mrn: true, firstName: true, lastName: true, gender: true,
              createdAt: true,
            },
          }),
          prisma.encounter.groupBy({
            by: ["doctorId"],
            where: { tenantId },
            _count: { id: true },
            orderBy: { _count: { id: "desc" } },
            take: 5,
          }),
        ]);

        const doctorIds = topDoctors.map((d) => d.doctorId);
        const doctors = await prisma.user.findMany({
          where: { id: { in: doctorIds } },
          select: { id: true, firstName: true, lastName: true },
        });
        const doctorMap = Object.fromEntries(doctors.map((d) => [d.id, d]));

        return NextResponse.json({
          patients: {
            byGender: totalByGender,
            recent: recentPatients,
            topDoctors: topDoctors.map((d) => ({
              ...d,
              doctor: doctorMap[d.doctorId] || null,
            })),
          },
        });
      }

      case "finance": {
        const paymentsWhere: {
          tenantId: string;
          status: string;
          createdAt?: { gte?: Date; lte?: Date };
        } = { tenantId, status: "completed" };
        if (startDate || endDate) paymentsWhere.createdAt = dateFilter;

        const invoicesWhere: {
          tenantId: string;
          createdAt?: { gte?: Date; lte?: Date };
        } = { tenantId };
        if (startDate || endDate) invoicesWhere.createdAt = dateFilter;

        const [revenueByMethod, totalRevenue, totalPayments, invoicesByStatus, revenueByMonth] =
          await Promise.all([
            prisma.payment.groupBy({
              by: ["method"],
              where: paymentsWhere,
              _sum: { amount: true },
              _count: { id: true },
            }),
            prisma.payment.aggregate({
              where: paymentsWhere,
              _sum: { amount: true },
            }),
            prisma.payment.count({ where: paymentsWhere }),
            prisma.invoice.groupBy({
              by: ["status"],
              where: invoicesWhere,
              _count: { id: true },
              _sum: { total: true, paidAmount: true },
            }),
            prisma.payment.findMany({
              where: paymentsWhere,
              select: { amount: true, createdAt: true },
              orderBy: { createdAt: "asc" },
            }),
          ]);

        const monthlyRevenueMap: Record<string, number> = {};
        revenueByMonth.forEach((p) => {
          const month = p.createdAt.toISOString().slice(0, 7);
          monthlyRevenueMap[month] = (monthlyRevenueMap[month] || 0) + Number(p.amount);
        });

        return NextResponse.json({
          finance: {
            revenueByMethod,
            totalRevenue: Number(totalRevenue._sum.amount || 0),
            totalPayments,
            invoicesByStatus,
            monthlyRevenue: monthlyRevenueMap,
          },
        });
      }

      default:
        return NextResponse.json({ error: "Invalid report type" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error generating report:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
