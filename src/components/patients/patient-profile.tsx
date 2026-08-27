"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { ArrowLeft, Phone, Mail, MapPin, Shield, Calendar, FileText, FlaskConical, Receipt, Pill } from "lucide-react";

interface PatientData {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  age: number | null;
  gender: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  emergencyContact: string | null;
  emergencyPhone: string | null;
  nationalId: string | null;
  insuranceProvider: string | null;
  insurancePolicyNo: string | null;
  createdAt: string;
  appointments: Array<{
    id: string;
    appointmentDate: string;
    status: string;
    type: string | null;
  }>;
  encounters: Array<{
    id: string;
    chiefComplaint: string | null;
    diagnosis: string | null;
    status: string;
    createdAt: string;
    doctor: { firstName: string; lastName: string };
  }>;
  prescriptions: Array<{
    id: string;
    status: string;
    createdAt: string;
    items: Array<{ medicationName: string; dose: string | null; frequency: string | null }>;
  }>;
  labOrders: Array<{
    id: string;
    status: string;
    createdAt: string;
    labTest: { name: string };
  }>;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    total: number | string;
    paidAmount: number | string;
    status: string;
    createdAt: string;
  }>;
}

interface PatientProfileProps {
  patientId: string;
}

export function PatientProfile({ patientId }: PatientProfileProps) {
  const router = useRouter();
  const [patient, setPatient] = React.useState<PatientData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    async function fetchPatient() {
      try {
        const response = await fetch(`/api/patients/${patientId}`);
        const data = await response.json();
        if (!response.ok) {
          setError(data.error || "Failed to load patient");
          return;
        }
        setPatient(data.patient);
      } catch {
        setError("Failed to load patient data");
      } finally {
        setIsLoading(false);
      }
    }
    fetchPatient();
  }, [patientId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-surface-strong rounded w-1/3" />
          <div className="h-32 bg-surface-strong rounded-xl" />
          <div className="h-48 bg-surface-strong rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="text-center py-12">
        <p className="text-lg font-medium text-ink">Patient not found</p>
        <p className="text-sm text-muted mt-1">{error}</p>
        <Button className="mt-4" onClick={() => router.push("/patients")}>
          Back to Patients
        </Button>
      </div>
    );
  }

  const genderColor = patient.gender === "male" ? "info" : "primary";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/patients")}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <Avatar firstName={patient.firstName} lastName={patient.lastName} size="lg" />
            <div>
              <h1 className="text-2xl font-semibold text-ink">
                {patient.firstName} {patient.lastName}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-sm text-muted font-mono">{patient.mrn}</span>
                <Badge variant={genderColor} size="sm">
                  {patient.gender === "male" ? "Male" : "Female"}
                </Badge>
                {patient.age && (
                  <span className="text-sm text-muted">{patient.age} years</span>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <FileText className="h-4 w-4 mr-1.5" />
            Print Card
          </Button>
          <Button size="sm">
            New Appointment
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Patient Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Contact */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {patient.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-muted" />
                  <span className="text-ink">{patient.phone}</span>
                </div>
              )}
              {patient.email && (
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted" />
                  <span className="text-ink">{patient.email}</span>
                </div>
              )}
              {patient.address && (
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-muted mt-0.5" />
                  <span className="text-ink">{patient.address}</span>
                </div>
              )}
              {!patient.phone && !patient.email && !patient.address && (
                <p className="text-sm text-muted">No contact information on file</p>
              )}
            </CardContent>
          </Card>

          {/* Emergency */}
          {(patient.emergencyContact || patient.emergencyPhone) && (
            <Card>
              <CardHeader>
                <CardTitle>Emergency Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {patient.emergencyContact && (
                  <p className="text-sm text-ink">{patient.emergencyContact}</p>
                )}
                {patient.emergencyPhone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted" />
                    <span className="text-ink">{patient.emergencyPhone}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Insurance */}
          {(patient.insuranceProvider || patient.insurancePolicyNo) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Insurance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {patient.insuranceProvider && (
                  <p className="text-sm text-ink">{patient.insuranceProvider}</p>
                )}
                {patient.insurancePolicyNo && (
                  <p className="text-xs text-muted">Policy: {patient.insurancePolicyNo}</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-semibold text-ink font-mono">{patient.appointments.length}</p>
                <p className="text-xs text-muted mt-1">Appointments</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-semibold text-ink font-mono">{patient.encounters.length}</p>
                <p className="text-xs text-muted mt-1">Visits</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-semibold text-ink font-mono">{patient.labOrders.length}</p>
                <p className="text-xs text-muted mt-1">Lab Orders</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-semibold text-ink font-mono">{patient.prescriptions.length}</p>
                <p className="text-xs text-muted mt-1">Prescriptions</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Visits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Recent Visits
              </CardTitle>
            </CardHeader>
            <CardContent>
              {patient.encounters.length === 0 ? (
                <p className="text-sm text-muted py-4 text-center">No visits recorded yet</p>
              ) : (
                <div className="space-y-3">
                  {patient.encounters.map((encounter) => (
                    <div
                      key={encounter.id}
                      className="flex items-center justify-between py-3 border-b border-hairline-soft last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {encounter.chiefComplaint || "No complaint recorded"}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          Dr. {encounter.doctor.firstName} {encounter.doctor.lastName} |{" "}
                          {new Date(encounter.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={encounter.status === "completed" ? "success" : "warning"}
                        size="sm"
                      >
                        {encounter.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Lab Orders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4" />
                Lab Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {patient.labOrders.length === 0 ? (
                <p className="text-sm text-muted py-4 text-center">No lab orders yet</p>
              ) : (
                <div className="space-y-3">
                  {patient.labOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between py-3 border-b border-hairline-soft last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink">{order.labTest.name}</p>
                        <p className="text-xs text-muted mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={
                          order.status === "released"
                            ? "success"
                            : order.status === "verified"
                            ? "info"
                            : "warning"
                        }
                        size="sm"
                      >
                        {order.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Prescriptions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Pill className="h-4 w-4" />
                Prescriptions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {patient.prescriptions.length === 0 ? (
                <p className="text-sm text-muted py-4 text-center">No prescriptions yet</p>
              ) : (
                <div className="space-y-3">
                  {patient.prescriptions.map((rx) => (
                    <div
                      key={rx.id}
                      className="flex items-center justify-between py-3 border-b border-hairline-soft last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {rx.items.map((i) => i.medicationName).join(", ") || "No medications"}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          {new Date(rx.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={rx.status === "active" ? "success" : "default"}
                        size="sm"
                      >
                        {rx.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Invoices */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Billing
              </CardTitle>
            </CardHeader>
            <CardContent>
              {patient.invoices.length === 0 ? (
                <p className="text-sm text-muted py-4 text-center">No invoices yet</p>
              ) : (
                <div className="space-y-3">
                  {patient.invoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between py-3 border-b border-hairline-soft last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink font-mono">
                          {invoice.invoiceNumber}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          {new Date(invoice.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-ink font-mono">
                          ETB {Number(invoice.total).toLocaleString()}
                        </p>
                        <Badge
                          variant={
                            invoice.status === "paid"
                              ? "success"
                              : invoice.status === "partial"
                              ? "warning"
                              : "danger"
                          }
                          size="sm"
                        >
                          {invoice.status}
                        </Badge>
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
