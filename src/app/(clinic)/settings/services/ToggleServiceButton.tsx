"use client";

import { useTransition } from "react";
import { toggleServiceStatusAction } from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { Power, PowerOff } from "lucide-react";

export function ToggleServiceButton({ serviceId, isActive }: { serviceId: string; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button 
      variant={isActive ? "outline" : "secondary"}
      size="sm"
      className={isActive ? "text-red-600 hover:text-red-700 hover:bg-red-50" : "text-green-600 hover:text-green-700 hover:bg-green-50"}
      disabled={isPending}
      onClick={() => startTransition(() => toggleServiceStatusAction(serviceId, isActive))}
    >
      {isActive ? (
        <><PowerOff className="h-4 w-4 mr-2" /> Disable</>
      ) : (
        <><Power className="h-4 w-4 mr-2" /> Enable</>
      )}
    </Button>
  );
}
