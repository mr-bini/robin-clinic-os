"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { saveClinicalRecordAction, completeConsultationAction } from "@/actions/clinical";

export function ConsultationForm({ visit }: { visit: any }) {
  const router = useRouter();
  const isReadOnly = visit.status === "COMPLETED";

  const record = visit.clinicalRecord || {};
  const [chiefComplaint, setChiefComplaint] = useState(record.chiefComplaint || "");
  const [subjective, setSubjective] = useState(record.subjective || "");
  const [objective, setObjective] = useState(record.objective || "");
  const [assessment, setAssessment] = useState(record.assessment || "");
  const [plan, setPlan] = useState(record.plan || "");
  const [diagnosis, setDiagnosis] = useState(record.diagnosis || "");

  const [isSaving, setIsSaving] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    setIsSaving(true);
    
    const formData = new FormData();
    formData.append("visitId", visit.id);
    formData.append("chiefComplaint", chiefComplaint);
    formData.append("subjective", subjective);
    formData.append("objective", objective);
    formData.append("assessment", assessment);
    formData.append("plan", plan);
    formData.append("diagnosis", diagnosis);

    await saveClinicalRecordAction(formData);
    setIsSaving(false);
    router.refresh();
  };

  const handleComplete = async () => {
    if (isReadOnly) return;
    setIsCompleting(true);
    
    // Auto-save before complete
    const formData = new FormData();
    formData.append("visitId", visit.id);
    formData.append("chiefComplaint", chiefComplaint);
    formData.append("subjective", subjective);
    formData.append("objective", objective);
    formData.append("assessment", assessment);
    formData.append("plan", plan);
    formData.append("diagnosis", diagnosis);
    
    await saveClinicalRecordAction(formData);
    
    const res = await completeConsultationAction(visit.id);
    if (res.success) {
      router.push("/doctor");
    } else {
      setIsCompleting(false);
      alert("Failed to complete consultation.");
    }
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <form onSubmit={handleSave} className="bg-white p-6 rounded-xl border shadow-sm space-y-6">
          <h2 className="text-lg font-semibold border-b pb-2">SOAP Notes</h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Chief Complaint</label>
              <Input 
                value={chiefComplaint} 
                onChange={(e) => setChiefComplaint(e.target.value)} 
                disabled={isReadOnly || isSaving} 
                placeholder="Primary reason for visit..."
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Subjective</label>
                <Textarea 
                  value={subjective} 
                  onChange={(e) => setSubjective(e.target.value)} 
                  disabled={isReadOnly || isSaving} 
                  rows={4} 
                  placeholder="Patient's reported symptoms..."
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Objective</label>
                <Textarea 
                  value={objective} 
                  onChange={(e) => setObjective(e.target.value)} 
                  disabled={isReadOnly || isSaving} 
                  rows={4} 
                  placeholder="Clinical observations and vitals..."
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Assessment</label>
              <Textarea 
                value={assessment} 
                onChange={(e) => setAssessment(e.target.value)} 
                disabled={isReadOnly || isSaving} 
                rows={3} 
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Diagnosis</label>
              <Input 
                value={diagnosis} 
                onChange={(e) => setDiagnosis(e.target.value)} 
                disabled={isReadOnly || isSaving} 
                placeholder="Primary diagnosis..."
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Plan</label>
              <Textarea 
                value={plan} 
                onChange={(e) => setPlan(e.target.value)} 
                disabled={isReadOnly || isSaving} 
                rows={3} 
                placeholder="Treatment plan..."
              />
            </div>
          </div>

          {!isReadOnly && (
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="submit" variant="outline" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Draft"}
              </Button>
              <Button type="button" onClick={handleComplete} disabled={isCompleting || isSaving}>
                {isCompleting ? "Completing..." : "Complete Consultation"}
              </Button>
            </div>
          )}
        </form>
      </div>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <h2 className="text-lg font-semibold border-b pb-2 mb-4">Prescriptions</h2>
          {visit.prescriptions?.length > 0 ? (
            <ul className="space-y-3 mb-4 text-sm">
              {visit.prescriptions.map((px: any) => (
                <li key={px.id} className="p-3 bg-surface-soft rounded border">
                  <div className="font-semibold">{px.medicine}</div>
                  <div className="text-muted-foreground">{px.dosage} - {px.frequency} ({px.duration})</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground mb-4">No prescriptions added.</p>
          )}
          
          {!isReadOnly && (
            <Button variant="outline" className="w-full">
              + Add Prescription
            </Button>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <h2 className="text-lg font-semibold border-b pb-2 mb-4">Lab Orders</h2>
          {visit.labOrders?.length > 0 ? (
            <ul className="space-y-3 mb-4 text-sm">
              {visit.labOrders.map((lab: any) => (
                <li key={lab.id} className="p-3 bg-surface-soft rounded border flex justify-between">
                  <span className="font-medium">{lab.testName}</span>
                  <span className="text-muted-foreground text-xs">{lab.status}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground mb-4">No lab orders placed.</p>
          )}
          
          {!isReadOnly && (
            <Button variant="outline" className="w-full">
              + Request Lab Test
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
