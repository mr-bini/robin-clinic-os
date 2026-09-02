import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const session = await auth();
    const tenantId = session?.user?.tenantId;

    if (!tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawPatient = await prisma.withTenantContext(tenantId, async (tx) => {
      return tx.patient.findFirst({
        where: { id, tenantId },
        include: {
          appointments: {
            orderBy: { createdAt: "desc" }
          },
          prescriptions: {
            orderBy: { createdAt: "desc" }
          },
          labOrders: {
            orderBy: { createdAt: "desc" }
          },
          visits: {
            orderBy: { createdAt: "desc" },
            include: {
              clinicalRecord: {
                include: { doctor: true }
              },
              invoices: {
                include: { payments: true }
              }
            }
          }
        }
      });
    });

    if (!rawPatient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    // Map the database shape to the frontend PatientData shape
    const patient = {
      id: rawPatient.id,
      mrn: rawPatient.mrn,
      firstName: rawPatient.firstName,
      lastName: rawPatient.lastName,
      dateOfBirth: rawPatient.dob ? rawPatient.dob.toISOString() : null,
      age: rawPatient.dob ? new Date().getFullYear() - rawPatient.dob.getFullYear() : null,
      gender: rawPatient.gender,
      phone: rawPatient.phone,
      email: null,
      address: null,
      emergencyContact: null,
      emergencyPhone: null,
      nationalId: null,
      insuranceProvider: null,
      insurancePolicyNo: null,
      createdAt: rawPatient.createdAt.toISOString(),
      
      appointments: rawPatient.appointments.map(a => ({
        id: a.id,
        appointmentDate: a.appointmentDate.toISOString(),
        status: a.status,
        type: a.type
      })),

      encounters: rawPatient.visits.map(v => ({
        id: v.id,
        chiefComplaint: v.clinicalRecord?.chiefComplaint || null,
        diagnosis: v.clinicalRecord?.diagnosis || null,
        status: v.status,
        createdAt: v.createdAt.toISOString(),
        doctor: v.clinicalRecord?.doctor 
          ? { firstName: v.clinicalRecord.doctor.firstName, lastName: v.clinicalRecord.doctor.lastName }
          : { firstName: "Unknown", lastName: "Doctor" }
      })),

      prescriptions: rawPatient.prescriptions.map(p => ({
        id: p.id,
        status: p.status,
        createdAt: p.createdAt.toISOString(),
        items: [{ medicationName: p.medicine, dose: p.dosage, frequency: p.frequency }]
      })),

      labOrders: rawPatient.labOrders.map(l => ({
        id: l.id,
        status: l.status,
        createdAt: l.createdAt.toISOString(),
        labTest: { name: l.testName }
      })),

      invoices: rawPatient.visits.flatMap(v => v.invoices).map(i => {
        const paidAmount = i.payments.reduce((sum, p) => sum + Number(p.amount), 0);
        return {
          id: i.id,
          invoiceNumber: `INV-${i.id.slice(0, 6).toUpperCase()}`,
          total: Number(i.amount),
          paidAmount: paidAmount,
          status: i.status,
          createdAt: i.createdAt.toISOString()
        };
      })
    };

    return NextResponse.json({ patient });
  } catch (error: any) {
    console.error("Patient GET API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
