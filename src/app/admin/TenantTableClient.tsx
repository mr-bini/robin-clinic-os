"use client";

import { useTransition } from "react";
import { toggleTenantStatusAction } from "@/actions/platform-admin";
import { Button } from "@/components/ui/button";
import { Users, Activity } from "lucide-react";

export function TenantTableClient({ clinics }: { clinics: any[] }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (tenantId: string, currentStatus: boolean) => {
    startTransition(async () => {
      const result = await toggleTenantStatusAction(tenantId, currentStatus);
      if (!result.success) {
        alert(result.error);
      }
    });
  };

  return (
    <div className="divide-y border rounded-lg bg-white">
      {clinics.map((clinic) => (
        <div key={clinic.id} className="flex flex-col sm:flex-row items-center justify-between p-4 gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-lg">{clinic.name}</h3>
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                clinic.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {clinic.subscriptionStatus}
              </span>
            </div>
            <p className="text-sm text-gray-500 font-mono mt-1">{clinic.subdomain}.robin.com</p>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-gray-500 flex-1">
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              <span className="font-medium text-gray-900">{clinic._count.users}</span> Staff
            </div>
            <div className="flex items-center gap-1.5">
              <Activity className="h-4 w-4" />
              <span className="font-medium text-gray-900">{clinic._count.patients}</span> Patients
            </div>
          </div>
          
          <div className="flex-shrink-0 flex items-center gap-2">
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => window.location.href = `/admin/clinics/${clinic.id}/edit`}
            >
              Manage
            </Button>
            <Button 
              variant={clinic.isActive ? "danger" : "primary"} 
              size="sm"
              disabled={isPending}
              onClick={() => handleToggle(clinic.id, clinic.isActive)}
            >
              {isPending ? "..." : (clinic.isActive ? "Suspend" : "Activate")}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
