"use client";

import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSession } from "next-auth/react";
import {
  Users,
  Clock,
  DollarSign,
  UserPlus,
  Calendar,
  ListOrdered,
  CreditCard,
  FlaskConical,
  Pill,
  ArrowRight,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

function formatETB(amount: number): string {
  return `ETB ${amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

interface DashboardData {
  totalPatients: number;
  todayAppointments: number;
  pendingQueue: number;
  monthlyRevenue: number;
  pendingLabOrders: number;
  activePrescriptions: number;
  unpaidInvoices: number;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const initializedRef = React.useRef(false);

  React.useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      fetch("/api/reports?type=overview")
        .then((r) => r.json())
        .then((d) => setData(d.overview))
        .catch(() => console.error("Failed to load dashboard"))
        .finally(() => setIsLoading(false));
    }
  }, []);

  const firstName = session?.user?.firstName || "there";

  const stats = data
    ? [
        {
          label: "Total Patients",
          value: data.totalPatients.toLocaleString(),
          icon: Users,
          gradient: "stat-gradient-blue",
          iconColor: "text-primary",
          change: "+12%",
          changeType: "up" as const,
        },
        {
          label: "Today's Appointments",
          value: data.todayAppointments.toLocaleString(),
          icon: Calendar,
          gradient: "stat-gradient-purple",
          iconColor: "text-purple-600",
          change: "+5%",
          changeType: "up" as const,
        },
        {
          label: "In Queue",
          value: data.pendingQueue.toLocaleString(),
          icon: Clock,
          gradient: "stat-gradient-yellow",
          iconColor: "text-amber-600",
          change: "",
          changeType: "up" as const,
        },
        {
          label: "Monthly Revenue",
          value: formatETB(data.monthlyRevenue),
          icon: DollarSign,
          gradient: "stat-gradient-green",
          iconColor: "text-emerald-600",
          change: "+18%",
          changeType: "up" as const,
        },
      ]
    : [];

  const quickActions = [
    { label: "Register Patient", href: "/patients/new", icon: UserPlus },
    { label: "New Appointment", href: "/appointments/new", icon: Calendar },
    { label: "Queue Board", href: "/queue", icon: ListOrdered },
    { label: "Collect Payment", href: "/billing", icon: CreditCard },
    { label: "Lab Orders", href: "/lab", icon: FlaskConical },
    { label: "Pharmacy", href: "/pharmacy", icon: Pill },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink tracking-tight">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, {firstName}
          </h1>
          <p className="mt-1 text-[14px] text-muted">
            Here&apos;s what&apos;s happening at your clinic today.
          </p>
        </div>
        <p className="text-[13px] text-muted">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>
      </div>

      {/* Stats Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-surface-soft animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={`${stat.gradient} rounded-xl p-5 border border-white/60`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] font-medium text-body">{stat.label}</p>
                  <p className="text-2xl font-semibold text-ink mt-1.5 font-mono tracking-tight">
                    {stat.value}
                  </p>
                </div>
                <div className={`h-10 w-10 rounded-xl bg-white/80 flex items-center justify-center ${stat.iconColor} shadow-sm`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
              {stat.change && (
                <div className="flex items-center gap-1 mt-2">
                  {stat.changeType === "up" ? (
                    <TrendingUp className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-500" />
                  )}
                  <span className="text-[11px] font-medium text-emerald-600">{stat.change}</span>
                  <span className="text-[11px] text-muted">vs last month</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="group flex flex-col items-center gap-2.5 p-4 rounded-xl border border-hairline/50 hover:border-primary/20 hover:bg-primary/4 transition-all duration-150"
              >
                <div className="h-10 w-10 rounded-xl bg-surface-soft group-hover:bg-primary/10 flex items-center justify-center transition-colors duration-150">
                  <action.icon className="h-5 w-5 text-muted group-hover:text-primary transition-colors duration-150" />
                </div>
                <span className="text-[12px] font-medium text-ink text-center">{action.label}</span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Activity Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pending Lab Orders */}
        <Card hover>
          <CardContent>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl stat-gradient-blue flex items-center justify-center">
                  <FlaskConical className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-[13px] text-muted">Pending Lab Orders</p>
                  <p className="text-2xl font-semibold text-ink font-mono mt-0.5">
                    {data?.pendingLabOrders || 0}
                  </p>
                </div>
              </div>
            </div>
            <Link
              href="/lab"
              className="flex items-center gap-1.5 text-[13px] font-medium text-primary mt-4 group/link"
            >
              View lab queue
              <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
            </Link>
          </CardContent>
        </Card>

        {/* Active Prescriptions */}
        <Card hover>
          <CardContent>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl stat-gradient-purple flex items-center justify-center">
                  <Pill className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-[13px] text-muted">Active Prescriptions</p>
                  <p className="text-2xl font-semibold text-ink font-mono mt-0.5">
                    {data?.activePrescriptions || 0}
                  </p>
                </div>
              </div>
            </div>
            <Link
              href="/pharmacy"
              className="flex items-center gap-1.5 text-[13px] font-medium text-primary mt-4 group/link"
            >
              Open pharmacy
              <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
            </Link>
          </CardContent>
        </Card>

        {/* Outstanding Invoices */}
        <Card hover>
          <CardContent>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl stat-gradient-yellow flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-[13px] text-muted">Outstanding Invoices</p>
                  <p className="text-2xl font-semibold text-ink font-mono mt-0.5">
                    {data?.unpaidInvoices || 0}
                  </p>
                </div>
              </div>
            </div>
            <Link
              href="/billing"
              className="flex items-center gap-1.5 text-[13px] font-medium text-primary mt-4 group/link"
            >
              View billing
              <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
