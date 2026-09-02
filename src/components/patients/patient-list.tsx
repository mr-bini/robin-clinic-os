"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Plus, User, ChevronRight } from "lucide-react";

interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  email: string | null;
  gender: string;
  age: number | null;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function PatientList() {
  const router = useRouter();
  const [patients, setPatients] = React.useState<Patient[]>([]);
  const [pagination, setPagination] = React.useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const hasInitialized = React.useRef(false);

  const fetchPatients = React.useCallback(async (page: number, searchTerm: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });
      if (searchTerm) params.set("search", searchTerm);

      const response = await fetch(`/api/patients?${params}`);
      const data = await response.json();
      setPatients(data.patients || []);
      setPagination(data.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 });
    } catch {
      console.error("Failed to fetch patients");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      fetchPatients(1, "");
    }
  }, [fetchPatients]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchPatients(1, search);
  }

  function handlePageChange(page: number) {
    fetchPatients(page, search);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-normal text-ink tracking-tight">Patients</h1>
          <p className="mt-1 text-body">
            {pagination.total} patient{pagination.total !== 1 ? "s" : ""} registered
          </p>
        </div>
        <Button onClick={() => router.push("/patients/new")}>
          <Plus className="h-4 w-4 mr-1.5" />
          Register Patient
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1">
              <Input
                placeholder="Search by name, MRN, phone, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <Button type="submit" variant="secondary">
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Patient List */}
      <Card>
        <CardHeader>
          <CardTitle>Patient Records</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse flex items-center gap-4 py-3">
                  <div className="h-10 w-10 rounded-full bg-surface-strong" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-surface-strong rounded w-1/4" />
                    <div className="h-3 bg-surface-strong rounded w-1/6" />
                  </div>
                </div>
              ))}
            </div>
          ) : patients.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 text-muted-soft mx-auto mb-4" />
              <p className="text-lg font-medium text-ink">No patients found</p>
              <p className="text-sm text-muted mt-1">
                {search ? "Try a different search term" : "Register your first patient to get started"}
              </p>
              {!search && (
                <Button
                  className="mt-4"
                  onClick={() => router.push("/patients/new")}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Register Patient
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-hairline-soft">
              {patients.map((patient) => (
                <Link
                  key={patient.id}
                  href={`/patients/${patient.id}`}
                  className="flex items-center justify-between py-4 hover:bg-surface-soft -mx-8 px-8 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-surface-strong flex items-center justify-center text-sm font-semibold text-ink">
                      {patient.firstName.charAt(0)}{patient.lastName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {patient.firstName} {patient.lastName}
                      </p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted font-mono">{patient.mrn}</span>
                        <span className="text-xs text-muted">
                          {patient.gender === "male" ? "M" : "F"}
                          {patient.age ? ` | ${patient.age}y` : ""}
                        </span>
                        {patient.phone && (
                          <span className="text-xs text-muted">{patient.phone}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={patient.gender === "male" ? "info" : "primary"} size="sm">
                      {patient.gender === "male" ? "Male" : "Female"}
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-hairline-soft">
              <p className="text-sm text-muted">
                Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                {pagination.total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
