"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Phone, Mail, Shield, AlertTriangle, CheckCircle } from "lucide-react";

interface DuplicatePatient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  phone: string;
  gender: string;
  age: number | null;
}

export function PatientRegistrationForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [duplicate, setDuplicate] = React.useState<DuplicatePatient | null>(null);
  const [checkingDuplicate, setCheckingDuplicate] = React.useState(false);
  const [showDuplicateWarning, setShowDuplicateWarning] = React.useState(false);

  const [formData, setFormData] = React.useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    emergencyContact: "",
    emergencyPhone: "",
    nationalId: "",
    insuranceProvider: "",
    insurancePolicyNo: "",
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "phone" && value.length >= 10) {
      checkDuplicatePhone(value);
    }
  }

  async function checkDuplicatePhone(phone: string) {
    if (!phone || phone.length < 10) {
      setDuplicate(null);
      setShowDuplicateWarning(false);
      return;
    }

    setCheckingDuplicate(true);
    try {
      const response = await fetch(`/api/patients/duplicate?phone=${encodeURIComponent(phone)}`);
      const data = await response.json();
      if (data.duplicate) {
        setDuplicate(data.duplicate);
        setShowDuplicateWarning(true);
      } else {
        setDuplicate(null);
        setShowDuplicateWarning(false);
      }
    } catch {
      // Silently fail - not critical
    } finally {
      setCheckingDuplicate(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (showDuplicateWarning && duplicate) {
      setShowDuplicateWarning(true);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to register patient");
        return;
      }

      router.push(`/patients/${data.patient.id}`);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function useExistingPatient() {
    if (duplicate) {
      router.push(`/patients/${duplicate.id}`);
    }
  }

  function continueWithNew() {
    setShowDuplicateWarning(false);
    setDuplicate(null);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 rounded-lg bg-semantic-down/10 text-semantic-down text-sm flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Duplicate Warning */}
      {showDuplicateWarning && duplicate && (
        <div className="p-4 rounded-lg bg-accent-yellow/10 border border-accent-yellow/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-accent-yellow shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-ink">Potential duplicate found</p>
              <p className="text-sm text-body mt-1">
                A patient with this phone number already exists:
              </p>
              <div className="mt-3 p-3 bg-canvas rounded-lg border border-hairline">
                <p className="text-sm font-medium text-ink">
                  {duplicate.firstName} {duplicate.lastName}
                </p>
                <p className="text-xs text-muted mt-0.5">
                  MRN: {duplicate.mrn} | {duplicate.gender} | {duplicate.age ? `${duplicate.age} years` : "Age unknown"}
                </p>
              </div>
              <div className="flex gap-3 mt-3">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={useExistingPatient}
                >
                  Use Existing Patient
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={continueWithNew}
                >
                  Continue with New Patient
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Basic patient details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="First Name *"
              name="firstName"
              placeholder="Enter first name"
              value={formData.firstName}
              onChange={handleChange}
              leftIcon={<User className="h-4 w-4" />}
              required
            />
            <Input
              label="Last Name *"
              name="lastName"
              placeholder="Enter last name"
              value={formData.lastName}
              onChange={handleChange}
              required
            />
            <Input
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={handleChange}
            />
            <Input
              label="Age"
              name="age"
              type="number"
              placeholder="Enter age"
              value={formData.age}
              onChange={handleChange}
              hint="Calculated from date of birth if provided"
            />
            <Select
              label="Gender *"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              placeholder="Select gender"
              options={[
                { value: "male", label: "Male" },
                { value: "female", label: "Female" },
              ]}
              required
            />
            <div />
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
          <CardDescription>Phone, email, and address</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              placeholder="+251XXXXXXXXX or 09XXXXXXXX"
              value={formData.phone}
              onChange={handleChange}
              leftIcon={<Phone className="h-4 w-4" />}
              hint={checkingDuplicate ? "Checking for duplicates..." : undefined}
            />
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="patient@email.com"
              value={formData.email}
              onChange={handleChange}
              leftIcon={<Mail className="h-4 w-4" />}
            />
            <div className="md:col-span-2">
              <Textarea
                label="Address"
                name="address"
                placeholder="Enter full address"
                value={formData.address}
                onChange={handleChange}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contact */}
      <Card>
        <CardHeader>
          <CardTitle>Emergency Contact</CardTitle>
          <CardDescription>Person to contact in case of emergency</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Emergency Contact Name"
              name="emergencyContact"
              placeholder="Contact person name"
              value={formData.emergencyContact}
              onChange={handleChange}
            />
            <Input
              label="Emergency Contact Phone"
              name="emergencyPhone"
              type="tel"
              placeholder="+251XXXXXXXXX"
              value={formData.emergencyPhone}
              onChange={handleChange}
              leftIcon={<Phone className="h-4 w-4" />}
            />
          </div>
        </CardContent>
      </Card>

      {/* Identification & Insurance */}
      <Card>
        <CardHeader>
          <CardTitle>Identification & Insurance</CardTitle>
          <CardDescription>National ID and insurance details (optional)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="National ID / Passport"
              name="nationalId"
              placeholder="Enter ID number"
              value={formData.nationalId}
              onChange={handleChange}
            />
            <div />
            <Input
              label="Insurance Provider"
              name="insuranceProvider"
              placeholder="Insurance company name"
              value={formData.insuranceProvider}
              onChange={handleChange}
              leftIcon={<Shield className="h-4 w-4" />}
            />
            <Input
              label="Policy Number"
              name="insurancePolicyNo"
              placeholder="Enter policy number"
              value={formData.insurancePolicyNo}
              onChange={handleChange}
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isLoading}
          disabled={showDuplicateWarning}
        >
          <CheckCircle className="h-4 w-4 mr-1.5" />
          Register Patient
        </Button>
      </div>
    </form>
  );
}
