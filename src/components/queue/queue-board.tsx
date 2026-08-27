"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Users,
  Clock,
  CheckCircle,
  SkipForward,
  UserCheck,
  Search,
  Play,
  AlertTriangle,
} from "lucide-react";

interface QueueEntry {
  id: string;
  position: number;
  tokenNumber: string | null;
  status: string;
  priority: string;
  checkedInAt: string;
  calledAt: string | null;
  startedAt: string | null;
  patient: {
    id: string;
    mrn: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    age: number | null;
    gender: string;
  };
  appointment: {
    id: string;
    type: string | null;
    appointmentDate: string;
  } | null;
}

interface QueueStats {
  status: string;
  _count: { id: number };
}

export function QueueBoard() {
  const [entries, setEntries] = React.useState<QueueEntry[]>([]);
  const [stats, setStats] = React.useState<QueueStats[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState("waiting");
  const [search, setSearch] = React.useState("");
  const hasInitialized = React.useRef(false);

  const fetchQueue = React.useCallback(async (status: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ status });
      const response = await fetch(`/api/queue?${params}`);
      const data = await response.json();
      setEntries(data.entries || []);
      setStats(data.stats || []);
    } catch {
      console.error("Failed to fetch queue");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      fetchQueue(statusFilter);
    }
  }, [statusFilter, fetchQueue]);

  async function updateStatus(entryId: string, newStatus: string) {
    try {
      const response = await fetch(`/api/queue/${entryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchQueue(statusFilter);
      }
    } catch {
      console.error("Failed to update queue entry");
    }
  }

  function getStatusConfig(status: string) {
    const configs: Record<string, { variant: "success" | "warning" | "danger" | "info" | "default"; icon: React.ReactNode }> = {
      waiting: { variant: "warning", icon: <Clock className="h-4 w-4" /> },
      called: { variant: "info", icon: <UserCheck className="h-4 w-4" /> },
      in_consultation: { variant: "info", icon: <Play className="h-4 w-4" /> },
      completed: { variant: "success", icon: <CheckCircle className="h-4 w-4" /> },
      skipped: { variant: "danger", icon: <SkipForward className="h-4 w-4" /> },
      no_show: { variant: "danger", icon: <AlertTriangle className="h-4 w-4" /> },
    };
    return configs[status] || { variant: "default" as const, icon: null };
  }

  const filteredEntries = entries.filter((entry) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      entry.patient.firstName.toLowerCase().includes(term) ||
      entry.patient.lastName.toLowerCase().includes(term) ||
      entry.patient.mrn.toLowerCase().includes(term) ||
      entry.tokenNumber?.toLowerCase().includes(term)
    );
  });

  const statCounts = Object.fromEntries(stats.map((s) => [s.status, s._count.id]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-normal text-ink tracking-tight">Queue</h1>
        <p className="mt-1 text-body">Manage patient queue and flow</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent-yellow/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{statCounts.waiting || 0}</p>
              <p className="text-xs text-muted">Waiting</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <UserCheck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{statCounts.called || 0}</p>
              <p className="text-xs text-muted">Called</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Play className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{statCounts.in_consultation || 0}</p>
              <p className="text-xs text-muted">In Progress</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-semantic-up/10 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-semantic-up" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{statCounts.completed || 0}</p>
              <p className="text-xs text-muted">Completed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by name, MRN, or token..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: "waiting", label: "Waiting" },
                { value: "called", label: "Called" },
                { value: "in_consultation", label: "In Consultation" },
                { value: "completed", label: "Completed" },
                { value: "all", label: "All" },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Queue List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Queue Board
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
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
          ) : filteredEntries.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-soft mx-auto mb-4" />
              <p className="text-lg font-medium text-ink">Queue is empty</p>
              <p className="text-sm text-muted mt-1">
                {search ? "No matching entries found" : "No patients in queue for this status"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-hairline-soft">
              {filteredEntries.map((entry) => {
                const statusCfg = getStatusConfig(entry.status);
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between py-4 hover:bg-surface-soft -mx-8 px-8 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Token Number */}
                      <div className="h-12 w-12 rounded-lg bg-surface-strong flex flex-col items-center justify-center">
                        <span className="text-xs text-muted">#{entry.tokenNumber}</span>
                        <span className="text-lg font-semibold text-ink font-mono">{entry.position}</span>
                      </div>

                      {/* Patient Info */}
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-ink">
                            {entry.patient.firstName} {entry.patient.lastName}
                          </p>
                          {entry.priority === "urgent" && (
                            <Badge variant="danger" size="sm">Urgent</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-xs text-muted font-mono">{entry.patient.mrn}</span>
                          <span className="text-xs text-muted">
                            {entry.patient.gender === "male" ? "M" : "F"}
                            {entry.patient.age ? ` | ${entry.patient.age}y` : ""}
                          </span>
                          {entry.appointment && (
                            <span className="text-xs text-muted">
                              {entry.appointment.type || "Visit"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Badge variant={statusCfg.variant} size="sm">
                        {entry.status.replace("_", " ")}
                      </Badge>

                      {entry.status === "waiting" && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => updateStatus(entry.id, "called")}
                        >
                          Call
                        </Button>
                      )}
                      {entry.status === "called" && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => updateStatus(entry.id, "in_consultation")}
                        >
                          Start
                        </Button>
                      )}
                      {entry.status === "in_consultation" && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => updateStatus(entry.id, "completed")}
                        >
                          Complete
                        </Button>
                      )}
                      {(entry.status === "waiting" || entry.status === "called") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateStatus(entry.id, "skipped")}
                        >
                          Skip
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
