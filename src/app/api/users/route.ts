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

    const users = await prisma.withTenantContext(tenantId, async (tx) => {
      return tx.user.findMany({
        orderBy: { firstName: "asc" }
      });
    });

    const formattedUsers = users.map(user => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: null,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: null,
      createdAt: new Date().toISOString(), // Mock value since schema lacks createdAt
      userRoles: [
        { role: { id: `role-${user.role}`, name: user.role } }
      ]
    }));

    return NextResponse.json({ users: formattedUsers });
  } catch (error: any) {
    console.error("Users GET API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
