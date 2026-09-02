"use client";

import { useTransition, useState, useRef } from "react";
import { addServiceAction } from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export function AddServiceForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    setError("");
    const priceStr = formData.get("price") as string;
    
    // Validate decimal client-side
    const price = parseFloat(priceStr);
    if (isNaN(price) || price < 0 || !/^\d+(\.\d{1,2})?$/.test(priceStr)) {
      setError("Please enter a valid price (e.g., 250.00)");
      return;
    }

    startTransition(async () => {
      try {
        await addServiceAction(formData);
        formRef.current?.reset();
      } catch (err: any) {
        setError(err.message || "Failed to add service");
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Service</CardTitle>
        <CardDescription>Create a new billable service for the clinic.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium leading-none">Service Name</label>
            <Input 
              id="name" 
              name="name" 
              placeholder="e.g., Consultation Fee, Complete Blood Count" 
              required 
              disabled={isPending}
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="price" className="text-sm font-medium leading-none">Price (ETB)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-mono text-sm">
                ETB
              </span>
              <Input 
                id="price" 
                name="price" 
                type="number" 
                step="0.01" 
                min="0"
                placeholder="0.00" 
                className="pl-12 font-mono"
                required 
                disabled={isPending}
              />
            </div>
            {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Adding...
              </>
            ) : (
              "Add Service"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
