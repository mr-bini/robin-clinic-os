import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export type TenantContext = {
  tenantId: string;
  tenant: {
    id: string;
    name: string;
    slug: string;
    subdomain: string;
    currency: string;
    timezone: string;
    hasPharmacy: boolean;
    hasLab: boolean;
  };
};

export async function resolveTenantFromRequest(
  request: NextRequest
): Promise<TenantContext | null> {
  const host = request.headers.get("host") || "";
  const subdomain = extractSubdomain(host);

  if (!subdomain) return null;

  const tenant = await prisma.tenant.findUnique({
    where: { subdomain },
    select: {
      id: true,
      name: true,
      slug: true,
      subdomain: true,
      currency: true,
      timezone: true,
      hasPharmacy: true,
      hasLab: true,
      isActive: true,
    },
  });

  if (!tenant || !tenant.isActive) return null;

  return { tenantId: tenant.id, tenant };
}

function extractSubdomain(host: string): string | null {
  const parts = host.split(".");

  if (parts.length >= 3) {
    return parts[0];
  }

  if (parts.length === 2 && parts[0] !== "www" && parts[0] !== "api") {
    return parts[0];
  }

  return null;
}

export async function getTenantBySubdomain(subdomain: string) {
  return prisma.tenant.findUnique({
    where: { subdomain },
  });
}
