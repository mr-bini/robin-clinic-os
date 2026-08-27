import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, password, clinicName } = body;

    if (!firstName || !lastName || !email || !password || !clinicName) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const tenantSlug = slugify(clinicName);

    const existingTenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (existingTenant) {
      return NextResponse.json(
        { error: "A clinic with this name already exists" },
        { status: 409 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: clinicName,
          slug: tenantSlug,
          subdomain: tenantSlug,
        },
      });

      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email,
          passwordHash,
          firstName,
          lastName,
          role: "clinic_admin",
        },
      });

      const adminRole = await tx.role.create({
        data: {
          tenantId: tenant.id,
          name: "Clinic Admin",
          description: "Full clinic administrator",
          isSystem: true,
        },
      });

      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: adminRole.id,
        },
      });

      const defaultDepartments = [
        { name: "Reception", code: "REC" },
        { name: "General Medicine", code: "GM" },
        { name: "Laboratory", code: "LAB" },
        { name: "Pharmacy", code: "PHARM" },
        { name: "Cashier", code: "CASH" },
      ];

      for (const dept of defaultDepartments) {
        await tx.department.create({
          data: {
            tenantId: tenant.id,
            name: dept.name,
            code: dept.code,
          },
        });
      }

      return { tenant, user };
    });

    return NextResponse.json({
      success: true,
      message: "Account created successfully",
      clinic: {
        name: result.tenant.name,
        subdomain: result.tenant.subdomain,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
