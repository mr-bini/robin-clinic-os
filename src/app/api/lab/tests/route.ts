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

    const tests = await prisma.labTest.findMany({
      where,
      orderBy: [{ category: "asc" }, { name: "asc" }],
      include: {
        service: { select: { id: true, name: true, price: true } },
      },
    });

    return NextResponse.json({ tests });
  } catch (error) {
    console.error("Error fetching lab tests:", error);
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
    const {
      name,
      code,
      category,
      sampleType,
      unit,
      referenceRange,
      referenceRangeMale,
      referenceRangeFemale,
      price,
      serviceId,
    } = body;

    if (!name) {
      return NextResponse.json({ error: "Test name is required" }, { status: 400 });
    }

    const test = await prisma.labTest.create({
      data: {
        tenantId: tenant.id,
        name,
        code: code || null,
        category: category || null,
        sampleType: sampleType || null,
        unit: unit || null,
        referenceRange: referenceRange || null,
        referenceRangeMale: referenceRangeMale || null,
        referenceRangeFemale: referenceRangeFemale || null,
        price: price ? parseFloat(price) : null,
        serviceId: serviceId || null,
      },
    });

    return NextResponse.json({ test }, { status: 201 });
  } catch (error) {
    console.error("Error creating lab test:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
