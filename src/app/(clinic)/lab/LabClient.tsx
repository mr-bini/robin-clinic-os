"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { enterLabResultAction, verifyLabResultAction } from "@/actions/lab";

export function LabClient({ labOrders }: { labOrders: any[] }) {
  const router = useRouter();
  
  const [resultValues, setResultValues] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEnterResult = async (orderId: string) => {
    const value = resultValues[orderId];
    if (!value) {
      setError("Please enter a result value");
      return;
    }
    
    setIsProcessing(orderId);
    setError(null);
    
    const formData = new FormData();
    formData.append("labOrderId", orderId);
    formData.append("resultValue", value);

    const result = await enterLabResultAction(formData);
    if (result.success) {
      router.refresh();
    } else {
      setError(result.error || "Failed to enter result.");
    }
    
    setIsProcessing(null);
  };

  const handleVerify = async (resultId: string) => {
    setIsProcessing(resultId);
    setError(null);
    
    const result = await verifyLabResultAction(resultId);
    if (result.success) {
      router.refresh();
    } else {
      setError(result.error || "Failed to verify result.");
    }
    
    setIsProcessing(null);
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        {labOrders.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No active lab orders found.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-soft border-b">
              <tr>
                <th className="px-4 py-3 font-medium text-muted-foreground">MRN</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Patient Name</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Test Name</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 font-medium text-right text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {labOrders.map((order) => {
                const isOrdered = order.status === "ORDERED";
                const isDraft = order.status === "COMPLETED" && order.labResult?.status === "DRAFT";
                const isVerified = order.labResult?.status === "VERIFIED";

                return (
                  <tr key={order.id} className="hover:bg-surface-soft/50 transition-colors">
                    <td className="px-4 py-4 font-medium">{order.patient.mrn}</td>
                    <td className="px-4 py-4">{order.patient.firstName} {order.patient.lastName}</td>
                    <td className="px-4 py-4 font-semibold">{order.testName}</td>
                    <td className="px-4 py-4">
                      {isOrdered && <span className="text-amber-600 font-medium">Pending Result</span>}
                      {isDraft && <span className="text-blue-600 font-medium">Draft (Needs Verification)</span>}
                      {isVerified && <span className="text-green-600 font-medium">Verified</span>}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2 items-center">
                        {isOrdered && (
                          <>
                            <Input 
                              placeholder="Result value..." 
                              className="w-40 h-8 text-xs"
                              value={resultValues[order.id] || ""}
                              onChange={(e) => setResultValues({ ...resultValues, [order.id]: e.target.value })}
                              disabled={isProcessing === order.id}
                            />
                            <Button 
                              size="sm" 
                              onClick={() => handleEnterResult(order.id)}
                              disabled={isProcessing === order.id}
                            >
                              Enter Result
                            </Button>
                          </>
                        )}

                        {isDraft && (
                          <>
                            <span className="text-xs bg-gray-100 px-2 py-1 rounded border mr-2">
                              Result: {order.labResult.resultValue}
                            </span>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleVerify(order.labResult.id)}
                              disabled={isProcessing === order.labResult.id}
                            >
                              Verify & Release
                            </Button>
                          </>
                        )}
                        
                        {isVerified && (
                          <span className="text-xs text-muted-foreground">Completed</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
