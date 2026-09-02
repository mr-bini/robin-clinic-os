"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function startConsultationAction(visitId: string) {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) throw new Error("Unauthorized");

  await prisma.withTenantContext(tenantId, async (tx) => {
    // Update Visit
    await tx.visit.update({
      where: { id: visitId },
      data: { status: "IN_CONSULTATION" }
    });

    // Update Queue
    await tx.queue.update({
      where: { visitId: visitId },
      data: { status: "CALLED" }
    });
  });

  return { success: true };
}

const ClinicalRecordSchema = z.object({
  visitId: z.string().uuid(),
  chiefComplaint: z.string().optional(),
  subjective: z.string().optional(),
  objective: z.string().optional(),
  assessment: z.string().optional(),
  plan: z.string().optional(),
  diagnosis: z.string().optional(),
});

export async function saveClinicalRecordAction(formData: FormData) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;
    const doctorId = session?.user?.id;

    if (!tenantId || !doctorId) throw new Error("Unauthorized");

    const rawData = Object.fromEntries(formData.entries());
    const validated = ClinicalRecordSchema.parse(rawData);

    await prisma.withTenantContext(tenantId, async (tx) => {
      const visit = await tx.visit.findUnique({
        where: { id: validated.visitId },
      });

      if (!visit) throw new Error("Visit not found");
      if (visit.status === "COMPLETED") {
        throw new Error("Cannot modify clinical records of a completed visit.");
      }

      // Upsert the clinical record securely within the isolated tenant scope
      await tx.clinicalRecord.upsert({
        where: { visitId: validated.visitId },
        create: {
          tenantId,
          visitId: validated.visitId,
          doctorId,
          chiefComplaint: validated.chiefComplaint,
          subjective: validated.subjective,
          objective: validated.objective,
          assessment: validated.assessment,
          plan: validated.plan,
          diagnosis: validated.diagnosis,
        },
        update: {
          chiefComplaint: validated.chiefComplaint,
          subjective: validated.subjective,
          objective: validated.objective,
          assessment: validated.assessment,
          plan: validated.plan,
          diagnosis: validated.diagnosis,
        }
      });
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to save record" };
  }
}

export async function completeConsultationAction(visitId: string) {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) throw new Error("Unauthorized");

  await prisma.withTenantContext(tenantId, async (tx) => {
    // Update Visit
    await tx.visit.update({
      where: { id: visitId },
      data: { status: "COMPLETED" }
    });

    // Update Queue
    await tx.queue.update({
      where: { visitId: visitId },
      data: { status: "COMPLETED" }
    });
  });

  return { success: true };
}
