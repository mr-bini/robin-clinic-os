"use client";

import { useTransition, useState, useRef } from "react";
import { inviteStaffAction } from "@/actions/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export function InviteStaffForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    setError("");

    startTransition(async () => {
      try {
        await inviteStaffAction(formData);
        formRef.current?.reset();
      } catch (err: any) {
        setError(err.message || "Failed to invite staff");
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite Staff</CardTitle>
        <CardDescription>Add a new employee to your clinic.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="firstName" className="text-sm font-medium leading-none">First Name</label>
              <Input id="firstName" name="firstName" required disabled={isPending} />
            </div>
            <div className="space-y-2">
              <label htmlFor="lastName" className="text-sm font-medium leading-none">Last Name</label>
              <Input id="lastName" name="lastName" required disabled={isPending} />
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium leading-none">Email Address</label>
            <Input id="email" name="email" type="email" required disabled={isPending} />
          </div>

          <div className="space-y-2">
            <label htmlFor="role" className="text-sm font-medium leading-none">Role</label>
            <select 
              id="role" 
              name="role" 
              required 
              disabled={isPending}
              className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Select a role...</option>
              <option value="DOCTOR">Doctor</option>
              <option value="CASHIER">Cashier (Billing)</option>
              <option value="PHARMACIST">Pharmacist</option>
              <option value="LAB_TECH">Lab Technician</option>
              <option value="CLINIC_ADMIN">Clinic Admin</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-600 mt-1">{error}</p>}

          <Button type="submit" disabled={isPending} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending Invite...
              </>
            ) : (
              "Send Invitation Email"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
