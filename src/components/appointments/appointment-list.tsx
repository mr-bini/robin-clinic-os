"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Calendar, Clock, User, ChevronRight, ChevronLeft } from "lucide-react";

interface Appointment {
  id: string;
  appointmentDate: string;
  status: string;
  type: string | null;
  duration: number | null;
  notes: string | null;
  patient: { id: string; mrn: string; firstName: string; lastName: string; phone: string | null };
  doctor: { id: string; firstName: string; lastName: string } | null;
  room: { id: string; name: string } | null;
}

const statusConfig: Record<string, { variant: "success" | "warning" | "danger" | "info" | "default"; label: string }> = {
  scheduled: { variant: "info", label: "Scheduled" },
  confirmed: { variant: "success", label: "Confirmed" },
  checked_in: { variant: "warning", label: "Checked In" },
  waiting: { variant: "warning", label: "Waiting" },
  in_consultation: { variant: "info", label: "In Consultation" },
  completed: { variant: "success", label: "Completed" },
  cancelled: { variant: "danger", label: "Cancelled" },
  no_show: { variant: "danger", label: "No Show" },
};

export function AppointmentList() {
  const router = useRouter();
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [selectedDate, setSelectedDate] = React.useState(
    new Date().toISOString().split("T")[0]
  );
  const [statusFilter, setStatusFilter] = React.useState("");
  const hasInitialized = React.useRef(false);

  const fetchAppointments = React.useCallback(async (date: string, status: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ date });
      if (status) params.set("status", status);

      const response = await fetch(`/api/appointments?${params}`);
      const data = await response.json();
      setAppointments(data.appointments || []);
    } catch {
      console.error("Failed to fetch appointments");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      fetchAppointments(selectedDate, statusFilter);
    }
  }, [selectedDate, statusFilter, fetchAppointments]);

  function changeDate(delta: number) {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + delta);
    setSelectedDate(date.toISOString().split("T")[0]);
  }

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString("en-ET", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-normal text-ink tracking-tight">Appointments</h1>
          <p className="mt-1 text-body">
            {appointments.length} appointment{appointments.length !== 1 ? "s" : ""} for this date
          </p>
        </div>
        <Button onClick={() => router.push("/appointments/new")}>
          <Plus className="h-4 w-4 mr-1.5" />
          New Appointment
        </Button>
      </div>

      {/* Date Navigation */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => changeDate(-1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="text-sm font-medium text-ink border-0 bg-transparent focus:outline-none focus:ring-0 cursor-pointer"
                />
              </div>
              <Button variant="ghost" size="sm" onClick={() => changeDate(1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedDate(new Date().toISOString().split("T")[0])}
              >
                Today
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: "", label: "All Statuses" },
                  { value: "scheduled", label: "Scheduled" },
                  { value: "confirmed", label: "Confirmed" },
                  { value: "checked_in", label: "Checked In" },
                  { value: "completed", label: "Completed" },
                  { value: "cancelled", label: "Cancelled" },
                ]}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appointment List */}
      <Card>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4 py-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse flex items-center gap-4 py-3">
                  <div className="h-12 w-12 rounded-lg bg-surface-strong" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-surface-strong rounded w-1/4" />
                    <div className="h-3 bg-surface-strong rounded w-1/6" />
                  </div>
                </div>
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-soft mx-auto mb-4" />
              <p className="text-lg font-medium text-ink">No appointments</p>
              <p className="text-sm text-muted mt-1">
                No appointments scheduled for this date
              </p>
              <Button className="mt-4" onClick={() => router.push("/appointments/new")}>
                <Plus className="h-4 w-4 mr-1.5" />
                Schedule Appointment
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-hairline-soft">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between py-4 hover:bg-surface-soft -mx-8 px-8 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex flex-col items-center justify-center">
                      <span className="text-xs font-medium text-primary">
                        {formatTime(apt.appointmentDate)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {apt.patient.firstName} {apt.patient.lastName}
                      </p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted font-mono">{apt.patient.mrn}</span>
                        {apt.doctor && (
                          <span className="text-xs text-muted flex items-center gap-1">
                            <User className="h-3 w-3" />
                            Dr. {apt.doctor.firstName} {apt.doctor.lastName}
                          </span>
                        )}
                        {apt.room && (
                          <span className="text-xs text-muted">{apt.room.name}</span>
                        )}
                        {apt.duration && (
                          <span className="text-xs text-muted flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {apt.duration}min
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {apt.type && (
                      <Badge variant="default" size="sm">
                        {apt.type}
                      </Badge>
                    )}
                    <Badge variant={statusConfig[apt.status]?.variant || "default"} size="sm">
                      {statusConfig[apt.status]?.label || apt.status}
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
