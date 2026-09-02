import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Plus, User, Eye } from "lucide-react";
import { redirect as nextRedirect } from "next/navigation";

// A small client component to handle debounced search by pushing to the URL
import { PatientSearchInput } from "./PatientSearchInput";

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.tenantId) {
    redirect("/auth/login");
  }

  const { q = "" } = await searchParams;

  const whereClause = q
    ? {
        OR: [
          { mrn: { contains: q, mode: "insensitive" as const } },
          { firstName: { contains: q, mode: "insensitive" as const } },
          { lastName: { contains: q, mode: "insensitive" as const } },
          { phone: { contains: q } },
        ],
      }
    : {};

  const patients = await prisma.withTenantContext(session.user.tenantId, async (tx) => {
    return tx.patient.findMany({
      where: whereClause,
      include: {
        visits: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        _count: {
          select: { visits: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Patient Registry</h1>
          <p className="text-gray-500">Master directory of all registered patients.</p>
        </div>
        <Link href="/patients/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Register New Patient
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="border-b bg-gray-50/50">
          <div className="flex items-center justify-between">
            <CardTitle>Directory</CardTitle>
            <PatientSearchInput defaultValue={q} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 border-b text-gray-600">
                <tr>
                  <th className="px-6 py-4 font-semibold">MRN</th>
                  <th className="px-6 py-4 font-semibold">Full Name</th>
                  <th className="px-6 py-4 font-semibold">Phone</th>
                  <th className="px-6 py-4 font-semibold">Gender</th>
                  <th className="px-6 py-4 font-semibold">Total Visits</th>
                  <th className="px-6 py-4 font-semibold">Last Visit</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      No patients found.
                    </td>
                  </tr>
                ) : (
                  patients.map((patient) => (
                    <tr key={patient.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-medium text-blue-600">{patient.mrn}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {patient.firstName} {patient.lastName}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{patient.phone || "N/A"}</td>
                      <td className="px-6 py-4 capitalize text-gray-600">{patient.gender.toLowerCase()}</td>
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        {patient._count.visits}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {patient.visits[0]
                          ? new Date(patient.visits[0].createdAt).toLocaleDateString()
                          : "Never"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/patients/${patient.id}`}>
                          <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                            <Eye className="h-4 w-4 mr-2" /> View Profile
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
