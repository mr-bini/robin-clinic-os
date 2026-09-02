import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { EditClinicClient } from "./EditClinicClient";

export default async function EditClinicPage({ params }: { params: { tenantId: string } | Promise<{ tenantId: string }> }) {
  const resolvedParams = await params;
  
  const tenant = await prisma.withBypassRls(async (tx) => {
    return tx.tenant.findUnique({
      where: { id: resolvedParams.tenantId }
    });
  });

  if (!tenant) notFound();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Manage Clinic</h1>
        <p className="text-muted-foreground mt-1">Update configuration or delete {tenant.name}.</p>
      </div>
      <EditClinicClient tenant={tenant} />
    </div>
  );
}
