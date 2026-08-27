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
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const where: {
      tenantId: string;
      isActive: boolean;
      name?: { contains: string; mode: "insensitive" };
      category?: string;
    } = { tenantId: tenant.id, isActive: true };

    if (search) where.name = { contains: search, mode: "insensitive" };
    if (category) where.category = category;

    const medications = await prisma.medication.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        stockItems: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { quantity: true, expiryDate: true },
        },
      },
    });

    const result = medications.map((med) => ({
      ...med,
      currentStock: med.stockItems[0]?.quantity ?? 0,
      latestExpiry: med.stockItems[0]?.expiryDate ?? null,
    }));

    return NextResponse.json({ medications: result });
  } catch (error) {
    console.error("Error fetching medications:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { name, genericName, category, form, strength, unit, reorderLevel } = body;

    if (!name) {
      return NextResponse.json({ error: "Medication name is required" }, { status: 400 });
    }

    const medication = await prisma.medication.create({
      data: {
        tenantId: tenant.id,
        name,
        genericName: genericName || null,
        category: category || null,
        form: form || null,
        strength: strength || null,
        unit: unit || null,
        reorderLevel: reorderLevel ? parseInt(reorderLevel, 10) : null,
      },
    });

    return NextResponse.json({ medication }, { status: 201 });
  } catch (error) {
    console.error("Error creating medication:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
