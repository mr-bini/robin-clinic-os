"use client";

import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "@/lib/use-intersection-observer";
import {
  Check,
  Users,
  Clock,
  Copy,
  Package,
  Receipt,
  FolderOpen,
  Eye,
  BarChart3,
} from "lucide-react";

const benefits = [
  {
    icon: Copy,
    text: "Replace paper-based workflows entirely",
  },
  {
    icon: Clock,
    text: "Reduce patient waiting time significantly",
  },
  {
    icon: Users,
    text: "Prevent duplicate patient records",
  },
  {
    icon: Package,
    text: "Track inventory with batch-level accuracy",
  },
  {
    icon: Receipt,
    text: "Simplify billing with ETB-native invoicing",
  },
  {
    icon: FolderOpen,
    text: "Centralize all medical records in one place",
  },
  {
    icon: Eye,
    text: "Improve clinic visibility and reporting",
  },
  {
    icon: BarChart3,
    text: "Make data-driven decisions with analytics",
  },
];

export function WhySection() {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.1 });

  return (
    <section className="py-28 md:py-36 bg-surface-soft/50">
      <div className="mx-auto max-w-[1280px] w-[calc(100%-48px)]">
        <div
          ref={ref}
          className={cn(
            "transition-all duration-700 ease-out",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <div className="text-center max-w-2xl mx-auto mb-20">
            <p className="text-[12px] font-semibold tracking-[0.15em] uppercase text-primary mb-4">
              Why Robin Clinic OS
            </p>
            <h2 className="text-[32px] md:text-[40px] font-semibold text-ink tracking-tight leading-[1.15]">
              Built for the reality of modern Ethiopian clinics.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-20 items-center">
            {/* Left: Mini Dashboard Visual */}
            <div className="relative">
              <div className="bg-canvas rounded-2xl border border-hairline/60 shadow-elevated p-6">
                {/* Mini stat row */}
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {[
                    { label: "Patients", value: "1,284", color: "text-primary" },
                    { label: "Revenue", value: "ETB 1.2M", color: "text-emerald-600" },
                    { label: "Queue", value: "8", color: "text-amber-600" },
                  ].map((s) => (
                    <div key={s.label} className="text-center p-3 bg-surface-soft rounded-xl">
                      <p className={cn("text-[18px] font-semibold font-mono", s.color)}>
                        {s.value}
                      </p>
                      <p className="text-[10px] text-muted mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
                {/* Mini chart bars */}
                <div className="flex items-end gap-1.5 h-20 mb-4">
                  {[30, 50, 35, 65, 45, 75, 55, 80, 60, 70, 85, 65].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-primary/10 rounded-sm"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
                {/* Mini table rows */}
                <div className="space-y-2">
                  {["Ato Kebede — General", "W/ro Tigist — Gynecology", "Ato Dawit — Pediatrics"].map(
                    (row) => (
                      <div
                        key={row}
                        className="flex items-center gap-2 py-1.5 border-b border-hairline/30 last:border-0"
                      >
                        <div className="h-6 w-6 rounded-full bg-primary/8 flex items-center justify-center">
                          <span className="text-[9px] font-semibold text-primary">
                            {row.charAt(0)}
                          </span>
                        </div>
                        <span className="text-[11px] text-ink">{row}</span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Right: Benefits List */}
            <div className="space-y-5">
              {benefits.map((benefit, i) => (
                <div
                  key={benefit.text}
                  className={cn(
                    "flex items-start gap-4 transition-all duration-700 ease-out",
                    isVisible
                      ? "opacity-100 translate-x-0"
                      : "opacity-0 translate-x-6"
                  )}
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  <div className="h-9 w-9 rounded-xl bg-primary/8 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="h-4 w-4 text-primary" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-[15px] font-medium text-ink leading-snug">
                      {benefit.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
