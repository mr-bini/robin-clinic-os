import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Wallet, AlertCircle } from "lucide-react";

export default async function CashierDashboard() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;
  const role = session?.user?.role;

  if (!tenantId) redirect("/auth/login");
  if (role !== "cashier" && role !== "clinic_admin") redirect("/dashboard");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const metrics = await prisma.withTenantContext(tenantId, async (tx) => {
    const totalCollectionResult = await tx.payment.aggregate({
      where: { createdAt: { gte: today } },
      _sum: { amount: true }
    });
    const todaysCollection = totalCollectionResult._sum.amount ? parseFloat(totalCollectionResult._sum.amount.toString()) : 0;

    const outstandingResult = await tx.invoice.aggregate({
      where: { status: "UNPAID" },
      _sum: { amount: true }
    });
    const outstandingBalances = outstandingResult._sum.amount ? parseFloat(outstandingResult._sum.amount.toString()) : 0;

    // Breakdown by method
    const breakdown = await tx.payment.groupBy({
      by: ['method'],
      where: { createdAt: { gte: today } },
      _sum: { amount: true }
    });

    const paymentMethods = breakdown.map(b => ({
      method: b.method,
      amount: b._sum.amount ? parseFloat(b._sum.amount.toString()) : 0
    }));

    return { todaysCollection, outstandingBalances, paymentMethods };
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Cashier Analytics</h1>
        <p className="text-muted-foreground mt-1">Daily financial collection and outstanding balances.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today's Total Collection</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{metrics.todaysCollection.toFixed(2)} ETB</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Outstanding Balances</CardTitle>
            <AlertCircle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{metrics.outstandingBalances.toFixed(2)} ETB</div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Method Breakdown (Today)</CardTitle>
            <Wallet className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.paymentMethods.length === 0 ? (
              <div className="text-sm text-muted-foreground">No payments collected today.</div>
            ) : (
              metrics.paymentMethods.map(pm => (
                <div key={pm.method} className="flex justify-between items-center text-sm font-medium">
                  <span>{pm.method}</span>
                  <span className="font-semibold">{pm.amount.toFixed(2)} ETB</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
