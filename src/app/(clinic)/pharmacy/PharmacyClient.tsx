"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { dispensePrescriptionAction } from "@/actions/pharmacy";

export function PharmacyClient({ prescriptions }: { prescriptions: any[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const handleDispense = async (prescriptionId: string) => {
    setIsProcessing(prescriptionId);
    setError(null);
    
    const result = await dispensePrescriptionAction(prescriptionId);
    
    if (result.success) {
      router.refresh();
    } else {
      setError(result.error || "Failed to dispense. Ensure sufficient inventory.");
    }
    
    setIsProcessing(null);
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 shadow-sm flex items-start">
          <svg className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <h3 className="font-bold text-sm">Dispense Error</h3>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        {prescriptions.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No pending prescriptions in the queue.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-soft border-b">
              <tr>
                <th className="px-4 py-3 font-medium text-muted-foreground">MRN</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Patient Name</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Medicine</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Dosage / Freq</th>
                <th className="px-4 py-3 font-medium text-right text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {prescriptions.map((px) => (
                <tr key={px.id} className="hover:bg-surface-soft/50 transition-colors">
                  <td className="px-4 py-4 font-medium">{px.patient.mrn}</td>
                  <td className="px-4 py-4">{px.patient.firstName} {px.patient.lastName}</td>
                  <td className="px-4 py-4 font-semibold text-primary">{px.medicine}</td>
                  <td className="px-4 py-4 text-muted-foreground">{px.dosage} - {px.frequency}</td>
                  <td className="px-4 py-4 text-right">
                    <Button 
                      size="sm" 
                      onClick={() => handleDispense(px.id)}
                      disabled={isProcessing === px.id}
                    >
                      {isProcessing === px.id ? "Dispensing..." : "Dispense"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
