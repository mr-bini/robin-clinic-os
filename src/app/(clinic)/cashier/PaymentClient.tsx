"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { processPaymentAction } from "@/actions/cashier";
import { Printer } from "lucide-react";

type VisitWithDetails = any; // Serialized Visit with Patient and Invoice relations

export function PaymentClient({ pendingVisits, clinicName }: { pendingVisits: VisitWithDetails[], clinicName: string }) {
  const router = useRouter();
  const [selectedVisit, setSelectedVisit] = useState<VisitWithDetails | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [amountReceived, setAmountReceived] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<any | null>(null);

  const activeInvoice = selectedVisit?.invoices?.[0];
  const amountDue = activeInvoice ? activeInvoice.amount : 0;
  
  const receivedNum = parseFloat(amountReceived) || 0;
  const change = (paymentMethod === "CASH" && receivedNum >= amountDue) ? receivedNum - amountDue : 0;

  const handleProcessClick = (visit: VisitWithDetails) => {
    setSelectedVisit(visit);
    setPaymentMethod("CASH");
    setAmountReceived("");
    setError(null);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInvoice || !selectedVisit) return;
    
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("invoiceId", activeInvoice.id);
    formData.append("visitId", selectedVisit.id);
    formData.append("amountReceived", amountReceived);
    formData.append("paymentMethod", paymentMethod);

    const result = await processPaymentAction(formData);

    if (result.success) {
      setReceipt({
        mrn: selectedVisit.patient.mrn,
        patientName: `${selectedVisit.patient.firstName} ${selectedVisit.patient.lastName}`,
        amountPaid: amountReceived,
        method: paymentMethod,
        date: new Date().toLocaleString(),
      });
      setSelectedVisit(null);
      router.refresh();
    } else {
      setError(result.error || "Payment failed");
    }
    setIsSubmitting(false);
  };

  if (receipt) {
    return (
      <div className="bg-white p-8 rounded border shadow-sm flex flex-col items-center">
        <div className="thermal-print border border-dashed border-gray-400 p-6 w-80 text-center flex flex-col items-center">
          <h2 className="font-bold text-xl mb-1 uppercase">{clinicName}</h2>
          <p className="text-sm mb-4">Payment Receipt</p>
          <div className="w-full border-t border-black mb-4"></div>
          <p className="text-sm mb-1 font-semibold">{receipt.patientName} ({receipt.mrn})</p>
          <p className="text-sm mb-1">Method: {receipt.method}</p>
          <p className="text-lg font-bold mb-4 mt-2">Amount Paid: {receipt.amountPaid} ETB</p>
          <div className="w-full border-t border-black mb-3"></div>
          <p className="text-xs text-muted-foreground">{receipt.date}</p>
        </div>
        <div className="flex gap-4 mt-6 no-print">
          <Button onClick={() => window.print()} className="gap-2">
            <Printer className="h-4 w-4" /> Print Receipt
          </Button>
          <Button variant="outline" onClick={() => setReceipt(null)}>
            Back to Queue
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {pendingVisits.length === 0 ? (
        <div className="bg-white p-8 rounded border text-center text-muted-foreground">
          No patients waiting for payment.
        </div>
      ) : (
        <div className="bg-white rounded border overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-soft border-b">
              <tr>
                <th className="px-4 py-3 font-medium text-muted-foreground">MRN</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Patient Name</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Service</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Amount Due</th>
                <th className="px-4 py-3 font-medium text-right text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {pendingVisits.map((visit) => {
                const invoice = visit.invoices[0];
                return (
                  <tr key={visit.id} className="hover:bg-surface-soft/50 transition-colors">
                    <td className="px-4 py-4 font-medium">{visit.patient.mrn}</td>
                    <td className="px-4 py-4">{visit.patient.firstName} {visit.patient.lastName}</td>
                    <td className="px-4 py-4 text-muted-foreground">Consultation Fee</td>
                    <td className="px-4 py-4 font-semibold">{invoice?.amount || "0.00"} ETB</td>
                    <td className="px-4 py-4 text-right">
                      <Button size="sm" onClick={() => handleProcessClick(visit)}>
                        Process
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedVisit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 border">
            <h3 className="text-xl font-semibold mb-4">Process Payment</h3>
            
            {error && (
              <div className="p-3 mb-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100">
                {error}
              </div>
            )}
            
            <form onSubmit={handlePayment} className="space-y-5">
              <div className="flex justify-between items-center bg-surface-soft p-4 rounded-lg mb-2">
                <span className="font-medium text-muted-foreground">Total Due</span>
                <span className="text-3xl font-bold">{amountDue.toFixed(2)} <span className="text-lg">ETB</span></span>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  disabled={isSubmitting}
                >
                  <option value="CASH">CASH</option>
                  <option value="TRANSFER">TRANSFER</option>
                  <option value="TELEBIRR">TELEBIRR</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Amount Received (ETB)</label>
                <Input 
                  type="number" 
                  step="0.01" 
                  min={amountDue}
                  required 
                  value={amountReceived}
                  onChange={(e) => setAmountReceived(e.target.value)}
                  disabled={isSubmitting}
                  placeholder={`Min ${amountDue.toFixed(2)}`}
                  className="h-11"
                />
              </div>

              {paymentMethod === "CASH" && receivedNum >= amountDue && (
                <div className="flex justify-between items-center text-sm p-4 bg-green-50 text-green-800 rounded-lg border border-green-100">
                  <span className="font-medium">Change to give:</span>
                  <span className="text-xl font-bold">{change.toFixed(2)} ETB</span>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-8">
                <Button type="button" variant="outline" onClick={() => setSelectedVisit(null)} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Processing..." : "Confirm Payment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
