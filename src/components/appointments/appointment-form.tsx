"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Clock, User, AlertTriangle, CheckCircle } from "lucide-react";

interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
}

interface AppointmentFormProps {
  preselectedPatientId?: string;
}

export function AppointmentForm({ preselectedPatientId }: AppointmentFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [patientSearch, setPatientSearch] = React.useState("");
  const [patientResults, setPatientResults] = React.useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = React.useState<Patient | null>(null);
  const [showPatientSearch, setShowPatientSearch] = React.useState(false);

  const [formData, setFormData] = React.useState({
    patientId: preselectedPatientId || "",
    doctorId: "",
    appointmentDate: "",
    appointmentTime: "",
    duration: "30",
    type: "consultation",
    notes: "",
  });

  React.useEffect(() => {
    if (preselectedPatientId) {
      async function fetchPatient() {
        try {
          const response = await fetch(`/api/patients/${preselectedPatientId}`);
          const data = await response.json();
          if (data.patient) {
            setSelectedPatient(data.patient);
          }
        } catch {
          // ignore
        }
      }
      fetchPatient();
    }
  }, [preselectedPatientId]);

  async function searchPatients(term: string) {
    if (term.length < 2) {
      setPatientResults([]);
      return;
    }
    try {
      const response = await fetch(`/api/patients?search=${encodeURIComponent(term)}&limit=5`);
      const data = await response.json();
      setPatientResults(data.patients || []);
    } catch {
      // ignore
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!formData.patientId) {
      setError("Please select a patient");
      return;
    }

    if (!formData.appointmentDate) {
      setError("Please select a date");
      return;
    }

    setIsLoading(true);

    try {
      const appointmentDateTime = formData.appointmentTime
        ? `${formData.appointmentDate}T${formData.appointmentTime}`
        : formData.appointmentDate;

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          appointmentDate: appointmentDateTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create appointment");
        return;
      }

      router.push("/appointments");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 rounded-lg bg-semantic-down/10 text-semantic-down text-sm flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Patient Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Patient</CardTitle>
          <CardDescription>Select the patient for this appointment</CardDescription>
        </CardHeader>
        <CardContent>
          {selectedPatient ? (
            <div className="flex items-center justify-between p-3 bg-surface-soft rounded-lg">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-surface-strong flex items-center justify-center text-sm font-semibold">
                  {selectedPatient.firstName.charAt(0)}{selectedPatient.lastName.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">
                    {selectedPatient.firstName} {selectedPatient.lastName}
                  </p>
                  <p className="text-xs text-muted font-mono">{selectedPatient.mrn}</p>
                </div>
              </div>
              {!preselectedPatientId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedPatient(null);
                    setFormData((prev) => ({ ...prev, patientId: "" }));
                  }}
                >
                  Change
                </Button>
              )}
            </div>
          ) : (
            <div className="relative">
              <Input
                placeholder="Search patient by name, MRN, or phone..."
                value={patientSearch}
                onChange={(e) => {
                  setPatientSearch(e.target.value);
                  searchPatients(e.target.value);
                  setShowPatientSearch(true);
                }}
                leftIcon={<User className="h-4 w-4" />}
              />
              {showPatientSearch && patientResults.length > 0 && (
                <div className="absolute z-10 top-full mt-1 w-full bg-canvas border border-hairline rounded-xl shadow-lg py-1">
                  {patientResults.map((patient) => (
                    <button
                      key={patient.id}
                      type="button"
                      className="w-full px-4 py-3 text-left hover:bg-surface-soft flex items-center gap-3"
                      onClick={() => {
                        setSelectedPatient(patient);
                        setFormData((prev) => ({ ...prev, patientId: patient.id }));
                        setShowPatientSearch(false);
                        setPatientSearch("");
                      }}
                    >
                      <div className="h-8 w-8 rounded-full bg-surface-strong flex items-center justify-center text-xs font-semibold">
                        {patient.firstName.charAt(0)}{patient.lastName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {patient.firstName} {patient.lastName}
                        </p>
                        <p className="text-xs text-muted font-mono">{patient.mrn}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Appointment Details */}
      <Card>
        <CardHeader>
          <CardTitle>Appointment Details</CardTitle>
          <CardDescription>Set date, time, and duration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Date *"
              name="appointmentDate"
              type="date"
              value={formData.appointmentDate}
              onChange={handleChange}
              leftIcon={<Calendar className="h-4 w-4" />}
              required
            />
            <Input
              label="Time"
              name="appointmentTime"
              type="time"
              value={formData.appointmentTime}
              onChange={handleChange}
              leftIcon={<Clock className="h-4 w-4" />}
            />
            <Select
              label="Duration"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              options={[
                { value: "15", label: "15 minutes" },
                { value: "30", label: "30 minutes" },
                { value: "45", label: "45 minutes" },
                { value: "60", label: "1 hour" },
              ]}
            />
            <Select
              label="Type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              options={[
                { value: "consultation", label: "Consultation" },
                { value: "follow_up", label: "Follow-up" },
                { value: "emergency", label: "Emergency" },
                { value: "lab_review", label: "Lab Review" },
              ]}
            />
            <div className="md:col-span-2">
              <Textarea
                label="Notes"
                name="notes"
                placeholder="Additional notes for this appointment..."
                value={formData.notes}
                onChange={handleChange}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading}>
          <CheckCircle className="h-4 w-4 mr-1.5" />
          Schedule Appointment
        </Button>
      </div>
    </form>
  );
}
