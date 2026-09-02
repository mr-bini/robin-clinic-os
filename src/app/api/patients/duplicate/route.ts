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

    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    if (!phone) {
      return NextResponse.json({ isDuplicate: false });
    }

    const existingPatient = await prisma.withTenantContext(tenantId, async (tx) => {
      return tx.patient.findFirst({
        where: { phone }
      });
    });

    if (existingPatient) {
      return NextResponse.json({ 
        isDuplicate: true, 
        patient: existingPatient 
      });
    }

    return NextResponse.json({ isDuplicate: false });
  } catch (error: any) {
    console.error("Duplicate Check API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
