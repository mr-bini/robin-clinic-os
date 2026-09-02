"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { registerPatientAction } from "@/actions/clinic";
import { RegisterPatientSchema } from "@/lib/schemas";
import { PrintableToken } from "@/components/ui/PrintableToken";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "next-auth/react";

type FormValues = z.infer<typeof RegisterPatientSchema>;

export default function NewPatientPage() {
  const { data: session } = useSession();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    mrn: string;
    patientName: string;
    date: string;
    clinicName: string;
  } | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue } = useForm<FormValues>({
    resolver: zodResolver(RegisterPatientSchema),
  });

  const onSubmit = async (data: FormValues) => {
    setServerError(null);
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => formData.append(key, value));

    const result = await registerPatientAction(formData);

    if (result.success && result.data) {
      setSuccessData({
        mrn: result.data.mrn,
        patientName: `${data.firstName} ${data.lastName}`,
        date: new Date().toLocaleString(),
        clinicName: session?.user?.tenantSubdomain ? session.user.tenantSubdomain.toUpperCase() + " Clinic" : "Clinic",
      });
    } else {
      setServerError(result.error || "An unexpected error occurred.");
    }
  };

  if (successData) {
    return (
      <div className="p-8 max-w-2xl mx-auto space-y-6">
        <PrintableToken 
          mrn={successData.mrn}
          patientName={successData.patientName}
          date={successData.date}
          clinicName={successData.clinicName}
        />
        <div className="flex justify-center mt-6 no-print">
          <Button onClick={() => window.print()} size="lg">
            Print Token
          </Button>
        </div>
        <div className="flex justify-center mt-4 no-print">
          <Button variant="outline" onClick={() => setSuccessData(null)}>
            Register Another Patient
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Register New Patient</h1>
        <p className="text-muted-foreground text-sm">Enter patient details to generate an MRN and place them in the queue.</p>
      </div>

      {serverError && (
        <div className="p-4 bg-red-50 text-red-700 rounded border border-red-200">
          <strong className="font-semibold">Error:</strong> {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white p-6 rounded shadow-sm border">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-1 block">First Name</label>
            <Input {...register("firstName")} placeholder="John" disabled={isSubmitting} />
            {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Last Name</label>
            <Input {...register("lastName")} placeholder="Doe" disabled={isSubmitting} />
            {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Phone Number</label>
          <Input {...register("phone")} placeholder="+251..." disabled={isSubmitting} />
          {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Gender</label>
            <select
              {...register("gender")}
              disabled={isSubmitting}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
            {errors.gender && <p className="text-xs text-red-500 mt-1">{errors.gender.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Age</label>
            <Input type="number" {...register("age")} placeholder="e.g. 35" disabled={isSubmitting} />
            {errors.age && <p className="text-xs text-red-500 mt-1">{errors.age.message}</p>}
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Registering..." : "Register Patient"}
          </Button>
        </div>
      </form>
    </div>
  );
}
