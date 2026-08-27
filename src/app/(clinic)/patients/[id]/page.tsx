"use client";

import { useParams } from "next/navigation";
import { PatientProfile } from "@/components/patients/patient-profile";

export default function PatientDetailPage() {
  const params = useParams();
  const patientId = params.id as string;

  return <PatientProfile patientId={patientId} />;
}
