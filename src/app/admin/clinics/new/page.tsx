"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClinicAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Building2 } from "lucide-react";

export default function OnboardClinicPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState<any>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const result = await createClinicAction(formData);

    if (!result.success) {
      setError(result.error as string);
    } else {
      setSuccessData(result.data);
    }
    
    setIsLoading(false);
  }

  if (successData) {
    return (
      <div className="p-8 max-w-2xl mx-auto space-y-6">
        <Card className="border-green-200">
          <CardHeader className="bg-green-50/50">
            <CardTitle className="text-green-800">Clinic Onboarded Successfully!</CardTitle>
            <CardDescription>Securely share these credentials with the Clinic Administrator.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div>
              <p className="text-sm text-gray-500 font-medium">Clinic Name</p>
              <p className="font-medium">{successData.clinicName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Subdomain URL</p>
              <p className="font-mono text-sm bg-gray-100 p-2 rounded mt-1">https://{successData.subdomain}.robin.com</p>
            </div>
            <div className="pt-4 border-t">
              <div className="bg-green-50 p-6 rounded-lg border border-green-200 text-center mb-6">
                <h2 className="text-xl font-semibold text-green-800 mb-2">Clinic Created Successfully</h2>
                <p className="text-green-700">An invitation email has been dispatched to <strong>{successData.adminEmail}</strong>.</p>
              </div>
            </div>
            <div className="pt-4">
              <Link href="/admin" className="text-blue-600 hover:underline text-sm font-medium">
                &larr; Return to Dashboard
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin" className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 h-8 w-8">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Onboard New Clinic</h1>
          <p className="text-muted-foreground text-sm">Provision a new isolated workspace.</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Clinic Name</label>
                <Input name="clinicName" placeholder="e.g. Amen General Clinic" required />
              </div>

              <div>
                <label className="text-sm font-medium">Subdomain (URL Slug)</label>
                <div className="flex items-center gap-2 mt-1">
                  <Input name="subdomain" placeholder="amenclinic" required className="font-mono text-sm" />
                  <span className="text-gray-500 text-sm whitespace-nowrap">.robin.com</span>
                </div>
              </div>

              <div className="pt-4 border-t space-y-4 mt-6">
                <h3 className="text-sm font-semibold">Primary Administrator</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500">First Name</label>
                    <Input name="firstName" placeholder="John" required />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">Last Name</label>
                    <Input name="lastName" placeholder="Doe" required />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500">Admin Email</label>
                  <Input name="email" type="email" placeholder="admin@amenclinic.com" required />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Provisioning Workspace..." : "Create Clinic & Send Invite"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
