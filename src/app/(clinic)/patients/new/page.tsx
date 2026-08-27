import { PatientRegistrationForm } from "@/components/patients/patient-registration-form";

export default function NewPatientPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-normal text-ink tracking-tight">Register Patient</h1>
        <p className="mt-1 text-body">Add a new patient to the system</p>
      </div>
      <PatientRegistrationForm />
    </div>
  );
}
