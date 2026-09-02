import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Phone, Mail, Calendar, MapPin, Stethoscope, FileText, Pill, FlaskConical, Clock
} from "lucide-react";
import { StartVisitButton } from "./StartVisitButton";

export default async function PatientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.tenantId) {
    redirect("/auth/login");
  }

  const { id } = await params;

  const patient = await prisma.withTenantContext(session.user.tenantId, async (tx) => {
    return tx.patient.findFirst({
      where: { id },
      include: {
        visits: {
          orderBy: { createdAt: "desc" },
          include: {
            clinicalRecord: {
              include: { doctor: true }
            },
            prescriptions: true,
            labOrders: {
              include: { labResult: true }
            }
          }
        }
      }
    });
  });

  if (!patient) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Card */}
      <div className="flex flex-col sm:flex-row gap-6 justify-between items-start sm:items-center bg-white p-6 rounded-xl border shadow-sm">
        <div className="flex gap-6 items-center">
          <div className="h-16 w-16 bg-blue-100 text-blue-700 flex items-center justify-center rounded-full text-2xl font-bold">
            {patient.firstName[0]}{patient.lastName[0]}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {patient.firstName} {patient.lastName}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-600">
              <Badge className="font-mono bg-gray-50 text-gray-700 hover:bg-gray-100">{patient.mrn}</Badge>
              <span className="capitalize">{patient.gender.toLowerCase()}</span>
              {patient.phone && (
                <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {patient.phone}</span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Registered: {new Date(patient.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        <StartVisitButton patientId={patient.id} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Demographics (Can be expanded later) */}
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Demographics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">DOB</span>
                <span className="font-medium">{patient.dob ? new Date(patient.dob).toLocaleDateString() : 'Unknown'}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">Gender</span>
                <span className="font-medium capitalize">{patient.gender.toLowerCase()}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">Phone</span>
                <span className="font-medium">{patient.phone || 'N/A'}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Historical Timeline */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader className="bg-gray-50/50 border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-gray-400" /> Medical Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {patient.visits.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <p>No medical history available.</p>
                  <p className="text-sm mt-1">Start a new visit to record an encounter.</p>
                </div>
              ) : (
                <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                  {patient.visits.map((visit, index) => (
                    <div key={visit.id} className="relative flex items-start md:justify-between">
                      <div className="absolute left-5 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-blue-500 border-4 border-white shadow-sm mt-1.5" />
                      
                      <div className={`w-full ml-10 md:ml-0 md:w-[calc(50%-2rem)] ${index % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto'}`}>
                        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-gray-900">
                              {new Date(visit.createdAt).toLocaleDateString()}
                            </span>
                            <Badge className="text-xs bg-gray-100 text-gray-800 hover:bg-gray-200">
                              {visit.status.replace("_", " ")}
                            </Badge>
                          </div>
                          
                          {visit.clinicalRecord ? (
                            <div className="space-y-3 mt-3">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <Stethoscope className="h-4 w-4 text-blue-500" />
                                <span className="font-medium">
                                  Dr. {visit.clinicalRecord.doctor.firstName} {visit.clinicalRecord.doctor.lastName}
                                </span>
                              </div>
                              
                              <div className="bg-gray-50 rounded p-3 text-sm">
                                <div className="mb-2">
                                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Diagnosis</span>
                                  <p className="mt-0.5 text-gray-900">{visit.clinicalRecord.diagnosis || 'Pending'}</p>
                                </div>
                                <div>
                                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Chief Complaint</span>
                                  <p className="mt-0.5 text-gray-900">{visit.clinicalRecord.chiefComplaint || 'N/A'}</p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500 mt-2">No clinical record entered.</p>
                          )}

                          {(visit.prescriptions.length > 0 || visit.labOrders.length > 0) && (
                            <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                              {visit.prescriptions.length > 0 && (
                                <div>
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900 mb-1.5">
                                    <Pill className="h-3.5 w-3.5 text-purple-500" /> Prescriptions
                                  </div>
                                  <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside ml-1">
                                    {visit.prescriptions.map(p => (
                                      <li key={p.id}>{p.medicine} ({p.dosage})</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              
                              {visit.labOrders.length > 0 && (
                                <div>
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900 mb-1.5">
                                    <FlaskConical className="h-3.5 w-3.5 text-rose-500" /> Lab Orders
                                  </div>
                                  <ul className="text-xs text-gray-600 space-y-2">
                                    {visit.labOrders.map(l => (
                                      <li key={l.id} className="flex flex-col gap-1 bg-white border rounded px-2 py-1.5">
                                        <div className="flex justify-between items-center">
                                          <span className="font-medium">{l.testName}</span>
                                          <span className={`text-[10px] px-1.5 py-0.5 rounded ${l.labResult ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                            {l.labResult ? 'Verified' : 'Pending'}
                                          </span>
                                        </div>
                                        {l.labResult && (
                                          <div className="text-[10px] text-gray-500 bg-gray-50 p-1 rounded">
                                            Result: {l.labResult.resultValue}
                                          </div>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
