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
      select: { id: true },
    });
    if (!tenant) {
      return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    if (!phone) {
      return NextResponse.json({ error: "Phone number required" }, { status: 400 });
    }

    const normalizedPhone = phone.replace(/\s+/g, "");

    const existing = await prisma.patient.findFirst({
      where: {
        tenantId: tenant.id,
        isActive: true,
        OR: [
          { phone: normalizedPhone },
          { phone: phone },
          { phone: phone.replace(/^0/, "+251") },
          { phone: phone.replace(/^\+251/, "0") },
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
        createdAt: true,
      },
    });

    return NextResponse.json({ duplicate: existing || null });
  } catch (error) {
    console.error("Error checking duplicate:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
