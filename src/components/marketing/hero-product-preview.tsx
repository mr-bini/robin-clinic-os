"use client";

import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "@/lib/use-intersection-observer";
import {
  Users,
  Calendar,
  Clock,
  DollarSign,
  FlaskConical,
  TrendingUp,
  Activity,
} from "lucide-react";

export function HeroProductPreview() {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.05 });

  return (
    <div
      ref={ref}
      className={cn(
        "relative",
        "transition-all duration-1000 ease-out",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
      )}
    >
      {/* Dashboard Frame */}
      <div className="relative rounded-[20px] border border-hairline/60 bg-canvas shadow-elevated-lg overflow-hidden">
        {/* Title bar */}
        <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-hairline/50 bg-surface-soft/50">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <div className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <div className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex-1 text-center">
            <span className="text-[12px] text-muted-soft font-medium">
              Robin Clinic OS — Amena Medical Center
            </span>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-5 md:p-7 bg-surface-soft/30">
          {/* Top Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatMockup
              icon={Users}
              label="Total Patients"
              value="1,284"
              color="text-primary"
              bg="bg-primary/8"
            />
            <StatMockup
              icon={Calendar}
              label="Today's Appointments"
              value="23"
              color="text-purple-600"
              bg="bg-purple-50"
            />
            <StatMockup
              icon={Clock}
              label="In Queue"
              value="8"
              color="text-amber-600"
              bg="bg-amber-50"
            />
            <StatMockup
              icon={DollarSign}
              label="Monthly Revenue"
              value="ETB 1.2M"
              color="text-emerald-600"
              bg="bg-emerald-50"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Chart Card */}
            <div className="md:col-span-2 bg-canvas rounded-2xl border border-hairline/50 p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-[14px] font-semibold text-ink">
                    Patient Visits
                  </p>
                  <p className="text-[12px] text-muted mt-0.5">
                    Last 7 days
                  </p>
                </div>
                <div className="flex items-center gap-1 text-[12px] text-emerald-600 font-medium">
                  <TrendingUp className="h-3.5 w-3.5" />
                  +12%
                </div>
              </div>
              {/* Bar Chart */}
              <div className="flex items-end gap-2.5 h-36">
                {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                    <div
                      className={cn(
                        "w-full rounded-md transition-all duration-500",
                        i === 5 ? "bg-primary" : "bg-primary/15"
                      )}
                      style={{ height: `${h}%` }}
                    />
                    <span className="text-[10px] text-muted-soft">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Feed */}
            <div className="bg-canvas rounded-2xl border border-hairline/50 p-6">
              <p className="text-[14px] font-semibold text-ink mb-5">
                Recent Activity
              </p>
              <div className="space-y-4">
                {[
                  {
                    icon: Activity,
                    text: "Dr. Abebe completed consultation",
                    time: "2 min ago",
                    color: "text-primary",
                  },
                  {
                    icon: FlaskConical,
                    text: "Lab result verified for #L-0042",
                    time: "8 min ago",
                    color: "text-emerald-600",
                  },
                  {
                    icon: Users,
                    text: "New patient registered: Fatima H.",
                    time: "15 min ago",
                    color: "text-purple-600",
                  },
                  {
                    icon: DollarSign,
                    text: "Payment received: ETB 2,400",
                    time: "22 min ago",
                    color: "text-amber-600",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={cn("mt-0.5 shrink-0", item.color)}>
                      <item.icon className="h-4 w-4" strokeWidth={1.5} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] text-ink leading-snug">
                        {item.text}
                      </p>
                      <p className="text-[11px] text-muted-soft mt-0.5">
                        {item.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Row: Queue + Schedule */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Queue */}
            <div className="bg-canvas rounded-2xl border border-hairline/50 p-6">
              <p className="text-[14px] font-semibold text-ink mb-4">
                Queue Status
              </p>
              <div className="space-y-2.5">
                {[
                  { token: "Q-014", name: "Ato Kebede", dept: "General", wait: "5 min" },
                  { token: "Q-015", name: "W/ro Tigist", dept: "Gynecology", wait: "12 min" },
                  { token: "Q-016", name: "Ato Dawit", dept: "Pediatrics", wait: "18 min" },
                ].map((q) => (
                  <div
                    key={q.token}
                    className="flex items-center justify-between py-2.5 border-b border-hairline/30 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-mono font-semibold text-primary bg-primary/8 px-2.5 py-1 rounded-md">
                        {q.token}
                      </span>
                      <div>
                        <p className="text-[13px] font-medium text-ink">
                          {q.name}
                        </p>
                        <p className="text-[11px] text-muted-soft">{q.dept}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-muted-soft">
                      {q.wait}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Doctor Schedule */}
            <div className="bg-canvas rounded-2xl border border-hairline/50 p-6">
              <p className="text-[14px] font-semibold text-ink mb-4">
                Doctor Schedule
              </p>
              <div className="space-y-2.5">
                {[
                  {
                    name: "Dr. Abebe Kebede",
                    spec: "General Practice",
                    slots: "8 / 12",
                    status: "available",
                  },
                  {
                    name: "Dr. Sarah Ahmed",
                    spec: "Gynecology",
                    slots: "10 / 10",
                    status: "full",
                  },
                  {
                    name: "Dr. Mulugeta A.",
                    spec: "Pediatrics",
                    slots: "6 / 10",
                    status: "available",
                  },
                ].map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-center justify-between py-2.5 border-b border-hairline/30 last:border-0"
                  >
                    <div>
                      <p className="text-[13px] font-medium text-ink">
                        {doc.name}
                      </p>
                      <p className="text-[11px] text-muted-soft">{doc.spec}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[12px] font-mono text-ink">
                        {doc.slots}
                      </p>
                      <p
                        className={cn(
                          "text-[11px] font-medium",
                          doc.status === "available"
                            ? "text-emerald-600"
                            : "text-amber-600"
                        )}
                      >
                        {doc.status === "available" ? "Available" : "Full"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatMockup({
  icon: Icon,
  label,
  value,
  color,
  bg,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
  bg: string;
}) {
  return (
    <div className="bg-canvas rounded-xl border border-hairline/50 p-5">
      <div className="flex items-center justify-between mb-2.5">
        <p className="text-[12px] text-muted">{label}</p>
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", bg)}>
          <Icon className={cn("h-4 w-4", color)} strokeWidth={1.5} />
        </div>
      </div>
      <p className="text-[22px] font-semibold text-ink font-mono tracking-tight">
        {value}
      </p>
    </div>
  );
}
