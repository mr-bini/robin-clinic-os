import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const patient = await prisma.patient.findFirst({
      where: { id, tenantId: tenant.id },
      include: {
        appointments: {
          orderBy: { appointmentDate: "desc" },
          take: 10,
          select: {
            id: true,
            appointmentDate: true,
            status: true,
            type: true,
          },
        },
        encounters: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            chiefComplaint: true,
            diagnosis: true,
            status: true,
            createdAt: true,
            doctor: {
              select: { firstName: true, lastName: true },
            },
          },
        },
        prescriptions: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            status: true,
            createdAt: true,
            items: {
              select: { medicationName: true, dose: true, frequency: true },
            },
          },
        },
        labOrders: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            status: true,
            createdAt: true,
            labTest: { select: { name: true } },
          },
        },
        invoices: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            invoiceNumber: true,
            total: true,
            paidAmount: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    return NextResponse.json({ patient });
  } catch (error) {
    console.error("Error fetching patient:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const existing = await prisma.patient.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      dateOfBirth,
      age,
      gender,
      phone,
      email,
      address,
      emergencyContact,
      emergencyPhone,
      nationalId,
      insuranceProvider,
      insurancePolicyNo,
      isActive,
    } = body;

    const patient = await prisma.patient.update({
      where: { id },
      data: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(dateOfBirth !== undefined && { dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null }),
        ...(age !== undefined && { age: age ? parseInt(age, 10) : null }),
        ...(gender !== undefined && { gender }),
        ...(phone !== undefined && { phone: phone || null }),
        ...(email !== undefined && { email: email || null }),
        ...(address !== undefined && { address: address || null }),
        ...(emergencyContact !== undefined && { emergencyContact: emergencyContact || null }),
        ...(emergencyPhone !== undefined && { emergencyPhone: emergencyPhone || null }),
        ...(nationalId !== undefined && { nationalId: nationalId || null }),
        ...(insuranceProvider !== undefined && { insuranceProvider: insuranceProvider || null }),
        ...(insurancePolicyNo !== undefined && { insurancePolicyNo: insurancePolicyNo || null }),
        ...(isActive !== undefined && { isActive }),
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

    return NextResponse.json({ patient });
  } catch (error) {
    console.error("Error updating patient:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
