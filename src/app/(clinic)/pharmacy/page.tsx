import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { PharmacyClient } from "./PharmacyClient";

export default async function PharmacyDashboard() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) {
    redirect("/auth/login");
  }

  const pendingPrescriptions = await prisma.withTenantContext(tenantId, async (tx) => {
    return tx.prescription.findMany({
      where: {
        status: "PENDING",
      },
      include: {
        patient: true,
      },
      orderBy: { createdAt: "asc" }
    });
  });

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pharmacy Dashboard</h1>
        <p className="text-muted-foreground text-sm">Worklist of pending prescriptions to dispense.</p>
      </div>

      <PharmacyClient prescriptions={pendingPrescriptions} />
    </div>
  );
}
