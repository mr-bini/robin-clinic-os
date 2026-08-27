import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const subdomain = request.headers.get("x-tenant-subdomain");
    if (!subdomain) {
      return NextResponse.json({ error: "Tenant context required" }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { subdomain },
      select: { id: true, name: true, subdomain: true, slug: true },
    });
    if (!tenant) {
      return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
    }

    const [departments, rooms, services, roles, userCount] = await Promise.all([
      prisma.department.findMany({
        where: { tenantId: tenant.id, isActive: true },
        orderBy: { sortOrder: "asc" },
        include: { rooms: true, services: true },
      }),
      prisma.room.findMany({
        where: { tenantId: tenant.id, isActive: true },
        orderBy: { name: "asc" },
      }),
      prisma.service.findMany({
        where: { tenantId: tenant.id, isActive: true },
        orderBy: { name: "asc" },
      }),
      prisma.role.findMany({
        where: { tenantId: tenant.id },
        orderBy: { name: "asc" },
        include: { _count: { select: { users: true } } },
      }),
      prisma.user.count({ where: { tenantId: tenant.id, isActive: true } }),
    ]);

    return NextResponse.json({
      clinic: {
        ...tenant,
        departments,
        rooms,
        services,
        roles,
        userCount,
      },
    });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
