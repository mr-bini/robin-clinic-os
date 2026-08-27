import { AppointmentForm } from "@/components/appointments/appointment-form";

export default function NewAppointmentPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-normal text-ink tracking-tight">New Appointment</h1>
        <p className="mt-1 text-body">Schedule a new patient appointment</p>
      </div>
      <AppointmentForm />
    </div>
  );
}
