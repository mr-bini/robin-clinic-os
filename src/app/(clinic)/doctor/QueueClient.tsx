"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { startConsultationAction } from "@/actions/clinical";

export function QueueClient({ queue }: { queue: any[] }) {
  const router = useRouter();

  const handleCallPatient = async (visitId: string) => {
    const result = await startConsultationAction(visitId);
    if (result.success) {
      router.push(`/doctor/consultation/${visitId}`);
    } else {
      alert("Failed to start consultation");
    }
  };

  return (
    <div className="bg-white rounded border overflow-hidden">
      {queue.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground">No patients in the queue.</div>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-soft border-b">
            <tr>
              <th className="px-4 py-3 font-medium text-muted-foreground">Queue No.</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">MRN</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Patient Name</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Wait Time</th>
              <th className="px-4 py-3 font-medium text-right text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {queue.map((item) => {
              const waitTimeMins = Math.floor((new Date().getTime() - new Date(item.createdAt).getTime()) / 60000);
              return (
                <tr key={item.id} className="hover:bg-surface-soft/50 transition-colors">
                  <td className="px-4 py-4 font-semibold">{item.queueNumber}</td>
                  <td className="px-4 py-4 font-medium">{item.visit.patient.mrn}</td>
                  <td className="px-4 py-4">{item.visit.patient.firstName} {item.visit.patient.lastName}</td>
                  <td className="px-4 py-4 text-muted-foreground">{waitTimeMins} mins</td>
                  <td className="px-4 py-4 text-right">
                    <Button onClick={() => handleCallPatient(item.visitId)}>
                      Call Patient
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
