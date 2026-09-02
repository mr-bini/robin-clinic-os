"use client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { createVisitAction } from "./actions";
import { useTransition } from "react";

export function StartVisitButton({ patientId }: { patientId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button 
      onClick={() => startTransition(() => createVisitAction(patientId))}
      disabled={isPending}
      className="bg-blue-600 hover:bg-blue-700 text-white"
    >
      <Plus className="h-4 w-4 mr-2" />
      {isPending ? "Starting..." : "Start New Visit"}
    </Button>
  );
}
