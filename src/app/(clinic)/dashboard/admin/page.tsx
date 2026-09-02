import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, DollarSign, Users, FileText } from "lucide-react";

export default async function AdminDashboard() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;
  const role = session?.user?.role;

  if (!tenantId) redirect("/auth/login");
  if (role !== "clinic_admin") redirect("/dashboard");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const metrics = await prisma.withTenantContext(tenantId, async (tx) => {
    const todaysVisits = await tx.visit.count({
      where: { createdAt: { gte: today } }
    });

    const revenueResult = await tx.payment.aggregate({
      where: { createdAt: { gte: today } },
      _sum: { amount: true }
    });
    const todaysRevenue = revenueResult._sum.amount ? parseFloat(revenueResult._sum.amount.toString()) : 0;

    const unpaidInvoices = await tx.invoice.count({
      where: { status: "UNPAID" }
    });

    const activeDoctors = await tx.user.count({
      where: { role: "doctor" }
    });

    return { todaysVisits, todaysRevenue, unpaidInvoices, activeDoctors };
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Clinic Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of today's clinical and financial metrics.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today's Visits</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics.todaysVisits}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Revenue Today</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{metrics.todaysRevenue.toFixed(2)} ETB</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Invoices</CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">{metrics.unpaidInvoices}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Doctors</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics.activeDoctors}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
