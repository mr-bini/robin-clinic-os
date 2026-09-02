"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateTenantConfigAction, deleteTenantAction } from "@/actions/platform-admin";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function EditClinicClient({ tenant }: { tenant: any }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleUpdate = async (formData: FormData) => {
    formData.append("tenantId", tenant.id);
    startTransition(async () => {
      const result = await updateTenantConfigAction(formData);
      if (!result.success) {
        alert(result.error);
      } else {
        alert("Configuration updated successfully!");
      }
    });
  };

  const handleDelete = () => {
    if (!confirm(`Are you absolutely sure you want to permanently delete ${tenant.name}? This will wipe ALL data for this clinic.`)) {
      return;
    }
    
    startTransition(async () => {
      const result = await deleteTenantAction(tenant.id);
      if (!result.success) {
        alert(result.error);
      } else {
        router.push("/admin");
      }
    });
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Clinic Identity</CardTitle>
          <CardDescription>Core details and URL routing for this clinic.</CardDescription>
        </CardHeader>
        <form action={handleUpdate}>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium">Clinic Name</label>
                <Input id="name" name="name" defaultValue={tenant.name} required />
              </div>
              <div className="grid gap-2">
                <label htmlFor="subdomain" className="text-sm font-medium">Subdomain (Slug)</label>
                <Input id="subdomain" name="subdomain" defaultValue={tenant.subdomain} required />
                <p className="text-xs text-red-500">Warning: Changing this immediately logs out all users and changes their URL.</p>
              </div>
            </div>

            <div className="grid gap-2 pt-4 border-t">
              <label htmlFor="bannerMessage" className="text-sm font-medium">Custom Banner Message</label>
              <Input id="bannerMessage" name="bannerMessage" defaultValue={tenant.bannerMessage || ""} placeholder="e.g. Welcome to our new patient portal!" />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="grid gap-2">
                <label htmlFor="billingCycle" className="text-sm font-medium">Billing Cycle / Payment Offer</label>
                <select id="billingCycle" name="billingCycle" defaultValue={tenant.billingCycle} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" required>
                  <option value="MONTHLY">Monthly</option>
                  <option value="YEARLY">Yearly</option>
                  <option value="LIFETIME">Lifetime</option>
                </select>
              </div>
              <div className="grid gap-2">
                <label htmlFor="maxDoctors" className="text-sm font-medium">Max Doctors Allowed</label>
                <Input id="maxDoctors" name="maxDoctors" type="number" defaultValue={tenant.maxDoctors} required />
              </div>
            </div>
            
            <div className="space-y-3 pt-4 border-t">
              <label className="flex items-center gap-3">
                <input type="checkbox" name="hasPharmacy" defaultChecked={tenant.hasPharmacy} className="h-4 w-4" />
                <span className="text-sm font-medium">Enable Pharmacy Module</span>
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" name="hasLab" defaultChecked={tenant.hasLab} className="h-4 w-4" />
                <span className="text-sm font-medium">Enable Laboratory Module</span>
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" name="hasRadiology" defaultChecked={tenant.hasRadiology} className="h-4 w-4" />
                <span className="text-sm font-medium">Enable Radiology Module</span>
              </label>
            </div>
          </CardContent>
          <CardFooter className="bg-gray-50 flex justify-end">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Configuration"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card className="border-red-200 shadow-sm">
        <CardHeader className="bg-red-50/50">
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
          <CardDescription>Destructive actions for this tenant.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-600 mb-4">
            Once you delete a clinic, there is no going back. Please be certain.
          </p>
          <Button variant="danger" disabled={isPending} onClick={handleDelete}>
            Delete Clinic Permanently
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
