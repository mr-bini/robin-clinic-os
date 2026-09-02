import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Plus } from "lucide-react";
import { TenantTableClient } from "./TenantTableClient";

export default async function AdminDashboard() {
  const clinics = await prisma.withBypassRls(async (tx) => {
    return tx.tenant.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { users: true, patients: true },
        },
      },
    });
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Platform Administration</h1>
          <p className="text-muted-foreground mt-1">SaaS Control Center - Manage, monitor, and provision clinics.</p>
        </div>
        <Link href="/admin/clinics/new" className="inline-flex items-center justify-center font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2">
          <Plus className="h-4 w-4 mr-2" />
          Onboard New Clinic
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registered Clinics</CardTitle>
        </CardHeader>
        <CardContent>
          {clinics.length === 0 ? (
             <div className="text-center py-8">
               <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-3" />
               <p className="text-gray-900 font-medium">No clinics found</p>
               <p className="text-sm text-gray-500 mb-4">You haven't onboarded any clinics yet.</p>
             </div>
          ) : (
            <TenantTableClient clinics={clinics} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
