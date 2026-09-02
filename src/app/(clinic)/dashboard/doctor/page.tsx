import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, Clock } from "lucide-react";

export default async function DoctorDashboard() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;
  const doctorId = session?.user?.id;
  const role = session?.user?.role;

  if (!tenantId || !doctorId) redirect("/auth/login");
  if (role !== "doctor") redirect("/dashboard");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const metrics = await prisma.withTenantContext(tenantId, async (tx) => {
    const patientsSeenToday = await tx.clinicalRecord.count({
      where: { 
        doctorId: doctorId,
        createdAt: { gte: today }
      }
    });

    const totalCompleted = await tx.clinicalRecord.count({
      where: { doctorId: doctorId }
    });

    const pendingQueue = await tx.queue.count({
      where: { status: "WAITING" }
    });

    return { patientsSeenToday, totalCompleted, pendingQueue };
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Doctor Analytics</h1>
        <p className="text-muted-foreground mt-1">Your personal clinical performance metrics.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Patients Seen Today</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{metrics.patientsSeenToday}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Consultations</CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics.totalCompleted}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Queue Size</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">{metrics.pendingQueue}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
