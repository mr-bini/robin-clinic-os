import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { LabClient } from "./LabClient";

export default async function LaboratoryDashboard() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) {
    redirect("/auth/login");
  }

  const labOrders = await prisma.withTenantContext(tenantId, async (tx) => {
    return tx.labOrder.findMany({
      where: {
        status: { in: ["ORDERED", "COMPLETED"] },
      },
      include: {
        patient: true,
        visit: true,
        labResult: true,
      },
      orderBy: { createdAt: "desc" }
    });
  });

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Laboratory Dashboard</h1>
        <p className="text-muted-foreground text-sm">Manage lab orders, enter results, and verify them.</p>
      </div>

      <LabClient labOrders={labOrders} />
    </div>
  );
}
