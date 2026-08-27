"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Save, Send, Plus, Trash2, FileText, Stethoscope, ClipboardList } from "lucide-react";

interface PrescriptionItem {
  medicationName: string;
  strength: string;
  dose: string;
  frequency: string;
  duration: string;
  instructions: string;
  quantity: string;
}

export default function ConsultationPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;

  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<"emr" | "prescription">("emr");

  const [vitals, setVitals] = React.useState({
    temperature: "",
    bloodPressure: "",
    heartRate: "",
    respiratoryRate: "",
    weight: "",
    height: "",
    spo2: "",
  });

  const [emr, setEmr] = React.useState({
    chiefComplaint: "",
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
    diagnosis: "",
    notes: "",
  });

  const [prescriptions, setPrescriptions] = React.useState<PrescriptionItem[]>([
    { medicationName: "", strength: "", dose: "", frequency: "", duration: "", instructions: "", quantity: "" },
  ]);

  function addPrescriptionItem() {
    setPrescriptions((prev) => [
      ...prev,
      { medicationName: "", strength: "", dose: "", frequency: "", duration: "", instructions: "", quantity: "" },
    ]);
  }

  function removePrescriptionItem(index: number) {
    setPrescriptions((prev) => prev.filter((_, i) => i !== index));
  }

  function updatePrescriptionItem(index: number, field: keyof PrescriptionItem, value: string) {
    setPrescriptions((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  async function handleSaveEncounter() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/encounters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          doctorId: "current-user-id",
          chiefComplaint: emr.chiefComplaint,
          vitals,
          subjective: emr.subjective,
          objective: emr.objective,
          assessment: emr.assessment,
          plan: emr.plan,
          diagnosis: emr.diagnosis,
          notes: emr.notes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Failed to save encounter");
        return;
      }

      const encounterData = await response.json();

      const validPrescriptions = prescriptions.filter((p) => p.medicationName);
      if (validPrescriptions.length > 0) {
        await fetch("/api/prescriptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            encounterId: encounterData.encounter.id,
            patientId,
            doctorId: "current-user-id",
            items: validPrescriptions.map((p) => ({
              medicationName: p.medicationName,
              strength: p.strength,
              dose: p.dose,
              frequency: p.frequency,
              duration: p.duration,
              instructions: p.instructions,
              quantity: p.quantity ? parseInt(p.quantity, 10) : undefined,
            })),
          }),
        });
      }

      router.push("/doctor");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const tabs = [
    { id: "emr" as const, label: "Clinical Notes", icon: <Stethoscope className="h-4 w-4" /> },
    { id: "prescription" as const, label: "Prescription", icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-ink">Consultation</h1>
            <p className="text-sm text-muted">Patient ID: {patientId}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleSaveEncounter} isLoading={isLoading}>
            <Save className="h-4 w-4 mr-1.5" />
            Save Draft
          </Button>
          <Button onClick={handleSaveEncounter} isLoading={isLoading}>
            <Send className="h-4 w-4 mr-1.5" />
            Complete
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-semantic-down/10 text-semantic-down text-sm">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-hairline">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* EMR Tab */}
      {activeTab === "emr" && (
        <div className="space-y-6">
          {/* Vitals */}
          <Card>
            <CardHeader>
              <CardTitle>Vitals</CardTitle>
              <CardDescription>Patient vital signs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Input
                  label="Temperature"
                  placeholder="36.5°C"
                  value={vitals.temperature}
                  onChange={(e) => setVitals((v) => ({ ...v, temperature: e.target.value }))}
                />
                <Input
                  label="Blood Pressure"
                  placeholder="120/80"
                  value={vitals.bloodPressure}
                  onChange={(e) => setVitals((v) => ({ ...v, bloodPressure: e.target.value }))}
                />
                <Input
                  label="Heart Rate"
                  placeholder="72 bpm"
                  value={vitals.heartRate}
                  onChange={(e) => setVitals((v) => ({ ...v, heartRate: e.target.value }))}
                />
                <Input
                  label="Resp. Rate"
                  placeholder="16 /min"
                  value={vitals.respiratoryRate}
                  onChange={(e) => setVitals((v) => ({ ...v, respiratoryRate: e.target.value }))}
                />
                <Input
                  label="Weight"
                  placeholder="65 kg"
                  value={vitals.weight}
                  onChange={(e) => setVitals((v) => ({ ...v, weight: e.target.value }))}
                />
                <Input
                  label="Height"
                  placeholder="170 cm"
                  value={vitals.height}
                  onChange={(e) => setVitals((v) => ({ ...v, height: e.target.value }))}
                />
                <Input
                  label="SpO2"
                  placeholder="98%"
                  value={vitals.spo2}
                  onChange={(e) => setVitals((v) => ({ ...v, spo2: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* SOAP */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                SOAP Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                label="Chief Complaint"
                placeholder="What brings the patient in today?"
                value={emr.chiefComplaint}
                onChange={(e) => setEmr((s) => ({ ...s, chiefComplaint: e.target.value }))}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Textarea
                  label="Subjective"
                  placeholder="Patient's description of symptoms..."
                  value={emr.subjective}
                  onChange={(e) => setEmr((s) => ({ ...s, subjective: e.target.value }))}
                />
                <Textarea
                  label="Objective"
                  placeholder="Physical examination findings..."
                  value={emr.objective}
                  onChange={(e) => setEmr((s) => ({ ...s, objective: e.target.value }))}
                />
              </div>
              <Textarea
                label="Assessment"
                placeholder="Clinical assessment and differential diagnoses..."
                value={emr.assessment}
                onChange={(e) => setEmr((s) => ({ ...s, assessment: e.target.value }))}
              />
              <Input
                label="Diagnosis"
                placeholder="Primary diagnosis"
                value={emr.diagnosis}
                onChange={(e) => setEmr((s) => ({ ...s, diagnosis: e.target.value }))}
              />
              <Textarea
                label="Plan"
                placeholder="Treatment plan, follow-up instructions..."
                value={emr.plan}
                onChange={(e) => setEmr((s) => ({ ...s, plan: e.target.value }))}
              />
              <Textarea
                label="Additional Notes"
                placeholder="Any other notes..."
                value={emr.notes}
                onChange={(e) => setEmr((s) => ({ ...s, notes: e.target.value }))}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Prescription Tab */}
      {activeTab === "prescription" && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Prescriptions</CardTitle>
                <CardDescription>Medications for this visit</CardDescription>
              </div>
              <Button variant="secondary" size="sm" onClick={addPrescriptionItem}>
                <Plus className="h-4 w-4 mr-1" />
                Add Medication
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {prescriptions.map((item, index) => (
                <div
                  key={index}
                  className="p-4 border border-hairline rounded-xl space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ink">Medication {index + 1}</span>
                    {prescriptions.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removePrescriptionItem(index)}
                      >
                        <Trash2 className="h-4 w-4 text-semantic-down" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <Input
                      label="Medication *"
                      placeholder="e.g., Amoxicillin"
                      value={item.medicationName}
                      onChange={(e) => updatePrescriptionItem(index, "medicationName", e.target.value)}
                    />
                    <Input
                      label="Strength"
                      placeholder="e.g., 500mg"
                      value={item.strength}
                      onChange={(e) => updatePrescriptionItem(index, "strength", e.target.value)}
                    />
                    <Input
                      label="Dose"
                      placeholder="e.g., 1 tablet"
                      value={item.dose}
                      onChange={(e) => updatePrescriptionItem(index, "dose", e.target.value)}
                    />
                    <Input
                      label="Frequency"
                      placeholder="e.g., 3 times daily"
                      value={item.frequency}
                      onChange={(e) => updatePrescriptionItem(index, "frequency", e.target.value)}
                    />
                    <Input
                      label="Duration"
                      placeholder="e.g., 7 days"
                      value={item.duration}
                      onChange={(e) => updatePrescriptionItem(index, "duration", e.target.value)}
                    />
                    <Input
                      label="Quantity"
                      type="number"
                      placeholder="e.g., 21"
                      value={item.quantity}
                      onChange={(e) => updatePrescriptionItem(index, "quantity", e.target.value)}
                    />
                  </div>
                  <Input
                    label="Instructions"
                    placeholder="e.g., Take after meals"
                    value={item.instructions}
                    onChange={(e) => updatePrescriptionItem(index, "instructions", e.target.value)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
