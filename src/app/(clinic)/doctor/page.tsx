import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { QueueClient } from "./QueueClient";

export default async function DoctorQueueDashboard() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) {
    redirect("/auth/login");
  }

  const activeQueue = await prisma.withTenantContext(tenantId, async (tx) => {
    return tx.queue.findMany({
      where: {
        status: "WAITING",
      },
      include: {
        visit: {
          include: {
            patient: true,
          }
        }
      },
      orderBy: { createdAt: "asc" }
    });
  });

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Doctor Queue</h1>
        <p className="text-muted-foreground text-sm">Patients waiting for consultation.</p>
      </div>

      <QueueClient queue={activeQueue} />
    </div>
  );
}
