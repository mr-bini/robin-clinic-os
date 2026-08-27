import { prisma } from "@/lib/prisma";

export async function generateMRN(tenantId: string, tenantSlug: string): Promise<string> {
  const lastPatient = await prisma.patient.findFirst({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    select: { mrn: true },
  });

  let nextNumber = 1;

  if (lastPatient) {
    const parts = lastPatient.mrn.split("-");
    const lastNumber = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastNumber)) {
      nextNumber = lastNumber + 1;
    }
  }

  const code = tenantSlug.toUpperCase().slice(0, 4);
  return `${code}-${String(nextNumber).padStart(4, "0")}`;
}

export async function checkDuplicatePatient(
  tenantId: string,
  phone?: string | null
) {
  if (!phone) return null;

  const normalizedPhone = phone.replace(/\s+/g, "").replace(/^0/, "+251");

  const existing = await prisma.patient.findFirst({
    where: {
      tenantId,
      OR: [
        { phone: normalizedPhone },
        { phone: phone },
        { phone: phone.replace(/^(\+251)/, "0") },
      ],
    },
    select: {
      id: true,
      mrn: true,
      firstName: true,
      lastName: true,
      phone: true,
      gender: true,
      age: true,
    },
  });

  return existing;
}
