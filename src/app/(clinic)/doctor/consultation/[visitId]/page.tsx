import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ConsultationForm } from "./ConsultationForm";

export default async function ConsultationPage({ params }: { params: Promise<{ visitId: string }> }) {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) {
    redirect("/auth/login");
  }

  const { visitId } = await params;

  const visit = await prisma.withTenantContext(tenantId, async (tx) => {
    return tx.visit.findUnique({
      where: { id: visitId },
      include: {
        patient: true,
        clinicalRecord: true,
        prescriptions: true,
        labOrders: true,
      }
    });
  });

  if (!visit) {
    return <div>Visit not found</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clinical Consultation</h1>
          <p className="text-muted-foreground text-sm">
            Patient: {visit.patient.firstName} {visit.patient.lastName} ({visit.patient.mrn})
          </p>
        </div>
        <div className="text-sm font-medium px-3 py-1 bg-surface-soft rounded border">
          Status: <span className={visit.status === "COMPLETED" ? "text-green-600" : "text-blue-600"}>{visit.status}</span>
        </div>
      </div>

      <ConsultationForm visit={visit} />
    </div>
  );
}
