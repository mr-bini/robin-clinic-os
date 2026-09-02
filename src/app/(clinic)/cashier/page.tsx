import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { PaymentClient } from "./PaymentClient";

export default async function CashierDashboard() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) {
    redirect("/auth/login");
  }

  // Fetch pending visits scoped to the current tenant
  const pendingVisitsRaw = await prisma.withTenantContext(tenantId, async (tx) => {
    return tx.visit.findMany({
      where: {
        status: "PENDING_PAYMENT",
        invoices: {
          some: {
            status: "UNPAID"
          }
        }
      },
      include: {
        patient: true,
        invoices: {
          where: { status: "UNPAID" }
        }
      },
      orderBy: { createdAt: "asc" }
    });
  });

  // Serialize Decimal for Client Component compatibility
  const pendingVisits = pendingVisitsRaw.map((v) => ({
    ...v,
    invoices: v.invoices.map((i) => ({
      ...i,
      amount: parseFloat(i.amount.toString()),
    })),
  }));

  const clinicName = session.user.tenantSubdomain 
    ? session.user.tenantSubdomain.toUpperCase() + " Clinic" 
    : "Clinic";

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Cashier Dashboard</h1>
        <p className="text-muted-foreground text-sm">Process pending payments and place patients into the queue.</p>
      </div>

      <PaymentClient pendingVisits={pendingVisits} clinicName={clinicName} />
    </div>
  );
}
