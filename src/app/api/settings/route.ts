import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tenant = await prisma.withTenantContext(tenantId, async (tx) => {
      const data = await tx.tenant.findUnique({
        where: { id: tenantId },
        include: {
          departments: true,
          services: true,
          _count: {
            select: { users: true }
          }
        }
      });
      
      // Calculate roles based on users for the MVP stats
      const userRoles = await tx.user.groupBy({
        by: ['role'],
        _count: {
          id: true,
        },
      });

      if (!data) return null;
      return { ...data, userRoles };
    });

    if (!tenant) return NextResponse.json({ error: "Tenant not found" }, { status: 404 });

    const clinicSettings = {
      id: tenant.id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      slug: tenant.subdomain,
      departments: tenant.departments.map(d => ({
        id: d.id,
        name: d.name,
        code: d.name.substring(0, 3).toUpperCase(),
        isActive: true,
        rooms: [],
        services: [],
      })),
      rooms: [],
      services: tenant.services.map(s => ({
        id: s.id,
        name: s.name,
      })),
      roles: tenant.userRoles.map((r, i) => ({
        id: `role-${i}`,
        name: r.role,
        _count: { users: r._count.id }
      })),
      userCount: tenant._count?.users || 0,
    };

    return NextResponse.json({ clinic: clinicSettings });
  } catch (error: any) {
    console.error("Settings GET API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
