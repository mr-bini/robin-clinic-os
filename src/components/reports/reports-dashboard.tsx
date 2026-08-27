"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Users,
  Calendar,
  DollarSign,
  Stethoscope,
  FlaskConical,
  Pill,
  Clock,
  TrendingUp,
  FileText,
} from "lucide-react";

function formatETB(amount: number): string {
  return `ETB ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface OverviewData {
  totalPatients: number;
  todayAppointments: number;
  weeklyAppointments: number;
  monthlyAppointments: number;
  totalEncounters: number;
  pendingQueue: number;
  pendingLabOrders: number;
  activePrescriptions: number;
  monthlyRevenue: number;
  totalInvoices: number;
  unpaidInvoices: number;
}

interface PatientsData {
  byGender: Array<{ gender: string; _count: { id: number } }>;
  recent: Array<{
    id: string;
    mrn: string;
    firstName: string;
    lastName: string;
    gender: string;
    createdAt: string;
  }>;
  topDoctors: Array<{
    doctorId: string;
    _count: { id: number };
    doctor: { id: string; firstName: string; lastName: string } | null;
  }>;
}

interface FinanceData {
  revenueByMethod: Array<{
    method: string;
    _sum: { amount: number | null };
    _count: { id: number };
  }>;
  totalRevenue: number;
  totalPayments: number;
  invoicesByStatus: Array<{
    status: string;
    _count: { id: number };
    _sum: { total: number | null; paidAmount: number | null };
  }>;
  monthlyRevenue: Record<string, number>;
}

export function ReportsDashboard() {
  const [activeReport, setActiveReport] = React.useState("overview");
  const [overview, setOverview] = React.useState<OverviewData | null>(null);
  const [patients, setPatients] = React.useState<PatientsData | null>(null);
  const [finance, setFinance] = React.useState<FinanceData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const initializedRef = React.useRef(false);

  const fetchReport = React.useCallback(async (type: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ type });
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      const response = await fetch(`/api/reports?${params}`);
      const data = await response.json();

      if (type === "overview") setOverview(data.overview);
      else if (type === "patients") setPatients(data.patients);
      else if (type === "finance") setFinance(data.finance);
    } catch {
      console.error("Failed to fetch report");
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate]);

  React.useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      fetchReport(activeReport);
    }
  }, [activeReport, fetchReport]);

  function switchReport(type: string) {
    setActiveReport(type);
    fetchReport(type);
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "patients", label: "Patients", icon: Users },
    { id: "finance", label: "Finance", icon: DollarSign },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-normal text-ink tracking-tight">Reports</h1>
          <p className="mt-1 text-body">Clinic analytics and insights</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-soft p-1 rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => switchReport(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeReport === tab.id
                ? "bg-canvas text-ink shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Date Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-xs text-muted block mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-hairline rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-muted block mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-hairline rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <Button variant="secondary" className="mt-5" onClick={() => fetchReport(activeReport)}>
              Apply
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4 animate-pulse">
                <div className="h-8 bg-surface-strong rounded w-1/2 mb-2" />
                <div className="h-4 bg-surface-strong rounded w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {activeReport === "overview" && overview && <OverviewReport data={overview} />}
          {activeReport === "patients" && patients && <PatientsReport data={patients} />}
          {activeReport === "finance" && finance && <FinanceReport data={finance} />}
        </>
      )}
    </div>
  );
}

function OverviewReport({ data }: { data: OverviewData }) {
  const stats = [
    { label: "Total Patients", value: data.totalPatients, icon: Users, color: "primary" },
    { label: "Today's Appointments", value: data.todayAppointments, icon: Calendar, color: "primary" },
    { label: "Monthly Appointments", value: data.monthlyAppointments, icon: Calendar, color: "primary" },
    { label: "Total Encounters", value: data.totalEncounters, icon: Stethoscope, color: "primary" },
    { label: "Pending Queue", value: data.pendingQueue, icon: Clock, color: "accent-yellow" },
    { label: "Pending Lab Orders", value: data.pendingLabOrders, icon: FlaskConical, color: "accent-yellow" },
    { label: "Active Prescriptions", value: data.activePrescriptions, icon: Pill, color: "primary" },
    { label: "Monthly Revenue", value: formatETB(data.monthlyRevenue), icon: DollarSign, color: "semantic-up" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl bg-${stat.color}/10 flex items-center justify-center`}>
                <stat.icon className={`h-5 w-5 text-${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-semibold text-ink font-mono">{stat.value}</p>
                <p className="text-xs text-muted">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Quick Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Patient Activity</p>
              <p className="text-sm text-muted">
                {data.totalPatients} registered patients, {data.todayAppointments} appointments today,
                {data.pendingQueue} currently in queue.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Clinical Activity</p>
              <p className="text-sm text-muted">
                {data.totalEncounters} total encounters, {data.pendingLabOrders} lab orders pending,
                {data.activePrescriptions} active prescriptions.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Financial Summary</p>
              <p className="text-sm text-muted">
                {formatETB(data.monthlyRevenue)} revenue this period, {data.unpaidInvoices} unpaid invoices
                out of {data.totalInvoices} total.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PatientsReport({ data }: { data: PatientsData }) {
  return (
    <div className="space-y-6">
      {/* Gender Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Gender Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-6">
            {data.byGender.map((item) => (
              <div key={item.gender} className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-ink font-mono">{item._count.id}</p>
                  <p className="text-xs text-muted capitalize">{item.gender || "Not specified"}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Doctors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4" />
            Top Doctors by Encounters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.topDoctors.map((item, index) => (
              <div key={item.doctorId} className="flex items-center justify-between py-2 border-b border-hairline-soft last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono text-muted w-6">{index + 1}.</span>
                  <span className="text-sm font-medium text-ink">
                    {item.doctor ? `Dr. ${item.doctor.firstName} ${item.doctor.lastName}` : item.doctorId}
                  </span>
                </div>
                <Badge variant="default" size="sm">{item._count.id} encounters</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Patients */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Recent Patients
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-hairline-soft">
            {data.recent.map((patient) => (
              <div key={patient.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink">{patient.firstName} {patient.lastName}</p>
                  <p className="text-xs text-muted font-mono">{patient.mrn}</p>
                </div>
                <div className="text-right">
                  <Badge variant="default" size="sm" className="capitalize">{patient.gender}</Badge>
                  <p className="text-xs text-muted mt-1">{new Date(patient.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function FinanceReport({ data }: { data: FinanceData }) {
  return (
    <div className="space-y-6">
      {/* Revenue Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-semantic-up/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-semantic-up" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{formatETB(data.totalRevenue)}</p>
              <p className="text-xs text-muted">Total Revenue</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{data.totalPayments}</p>
              <p className="text-xs text-muted">Total Payments</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent-yellow/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">
                {data.invoicesByStatus.reduce((sum, s) => sum + s._count.id, 0)}
              </p>
              <p className="text-xs text-muted">Total Invoices</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue by Method */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Revenue by Payment Method
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.revenueByMethod.map((item) => (
              <div key={item.method} className="flex items-center justify-between py-2 border-b border-hairline-soft last:border-0">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <DollarSign className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-ink capitalize">{item.method.replace("_", " ")}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono text-ink">{formatETB(Number(item._sum.amount))}</span>
                  <Badge variant="default" size="sm">{item._count.id}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Invoice Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Invoice Status Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data.invoicesByStatus.map((item) => {
              const variants: Record<string, "success" | "warning" | "danger" | "info" | "default"> = {
                paid: "success",
                partial: "warning",
                issued: "info",
                cancelled: "danger",
                draft: "default",
              };
              return (
                <div key={item.status} className="text-center p-4 bg-surface-soft rounded-xl">
                  <Badge variant={variants[item.status] || "default"} size="sm">{item.status}</Badge>
                  <p className="text-2xl font-semibold text-ink font-mono mt-2">{item._count.id}</p>
                  <p className="text-xs text-muted mt-1">{formatETB(Number(item._sum.total || 0))}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Revenue */}
      {Object.keys(data.monthlyRevenue).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Monthly Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(data.monthlyRevenue)
                .sort(([a], [b]) => b.localeCompare(a))
                .map(([month, revenue]) => (
                  <div key={month} className="flex items-center justify-between py-2 border-b border-hairline-soft last:border-0">
                    <span className="text-sm font-medium text-ink">{month}</span>
                    <span className="text-sm font-mono text-ink">{formatETB(revenue)}</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
