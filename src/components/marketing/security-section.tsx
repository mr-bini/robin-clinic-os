"use client";

import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "@/lib/use-intersection-observer";
import {
  ShieldCheck,
  Lock,
  Eye,
  Database,
  Key,
  Server,
} from "lucide-react";

const securityFeatures = [
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    description: "Control what each staff member can see and do based on their role.",
  },
  {
    icon: Lock,
    title: "Secure Authentication",
    description: "Encrypted passwords and secure session management for all users.",
  },
  {
    icon: Eye,
    title: "Audit Trails",
    description: "Track who accessed what and when across the entire system.",
  },
  {
    icon: Database,
    title: "Data Backups",
    description: "Regular automated backups to protect against data loss.",
  },
  {
    icon: Key,
    title: "Controlled Permissions",
    description: "Granular permission settings for every module and feature.",
  },
  {
    icon: Server,
    title: "Reliable Infrastructure",
    description: "Built on proven technology with 99.9% uptime commitment.",
  },
];

export function SecuritySection() {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.1 });

  return (
    <section className="py-28 md:py-36" id="security">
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
              Security &amp; Reliability
            </p>
            <h2 className="text-[32px] md:text-[40px] font-semibold text-ink tracking-tight leading-[1.15]">
              Your clinic&apos;s data deserves serious protection.
            </h2>
            <p className="mt-5 text-[17px] text-body max-w-xl mx-auto leading-relaxed">
              Enterprise-grade security measures to keep patient data safe and your clinic compliant.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {securityFeatures.map((feature, i) => (
              <div
                key={feature.title}
                className={cn(
                  "bg-canvas border border-hairline/60 rounded-2xl p-8 min-h-[200px] flex flex-col transition-all duration-300",
                  "hover:shadow-elevated hover:border-primary/10",
                  "transition-all duration-700 ease-out",
                  isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-6"
                )}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="h-11 w-11 rounded-xl bg-surface-soft flex items-center justify-center mb-4">
                  <feature.icon
                    className="h-5 w-5 text-primary"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="text-[16px] font-semibold text-ink mb-2">
                  {feature.title}
                </h3>
                <p className="text-[14px] text-body leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
