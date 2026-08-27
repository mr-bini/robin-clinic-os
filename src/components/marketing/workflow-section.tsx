"use client";

import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "@/lib/use-intersection-observer";
import {
  UserPlus,
  ListOrdered,
  Stethoscope,
  FlaskConical,
  Pill,
  CreditCard,
  BarChart3,
} from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    label: "Registration",
    description: "Register patient and assign MRN",
  },
  {
    icon: ListOrdered,
    label: "Queue",
    description: "Auto-assign token and queue position",
  },
  {
    icon: Stethoscope,
    label: "Consultation",
    description: "Doctor reviews and documents findings",
  },
  {
    icon: FlaskConical,
    label: "Laboratory",
    description: "Order tests and verify results",
  },
  {
    icon: Pill,
    label: "Pharmacy",
    description: "Dispense medication from inventory",
  },
  {
    icon: CreditCard,
    label: "Billing",
    description: "Generate invoice and collect payment",
  },
  {
    icon: BarChart3,
    label: "Reports",
    description: "Track performance and analytics",
  },
];

export function WorkflowSection() {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.1 });

  return (
    <section className="py-28 md:py-36 overflow-hidden bg-surface-soft/40" id="workflow">
      <div className="mx-auto max-w-[1280px] w-[calc(100%-48px)]">
        <div
          ref={ref}
          className={cn(
            "text-center max-w-2xl mx-auto mb-20 transition-all duration-700 ease-out",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          )}
        >
          <p className="text-[12px] font-semibold tracking-[0.15em] uppercase text-primary mb-4">
            Complete Workflow
          </p>
          <h2 className="text-[32px] md:text-[40px] font-semibold text-ink tracking-tight leading-[1.15]">
            From patient arrival to payment — everything connected.
          </h2>
        </div>

        {/* Desktop: Horizontal with connecting lines */}
        <div className="hidden md:block">
          <div className="relative flex items-start justify-between">
            {/* Connecting line */}
            <div className="absolute top-8 left-[6%] right-[6%] h-px bg-hairline/60" />
            <div
              className={cn(
                "absolute top-8 left-[6%] h-px bg-primary/30 transition-all duration-1000 ease-out",
                isVisible ? "w-[88%]" : "w-0"
              )}
            />

            {steps.map((step, i) => (
              <div
                key={step.label}
                className={cn(
                  "relative flex flex-col items-center text-center flex-1 transition-all duration-700 ease-out",
                  isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-6",
                )}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="relative z-10 h-[72px] w-[72px] rounded-2xl bg-canvas border border-hairline/60 shadow-sm flex items-center justify-center mb-5 transition-shadow duration-200">
                  <step.icon
                    className="h-7 w-7 text-primary"
                    strokeWidth={1.5}
                  />
                </div>
                <p className="text-[14px] font-semibold text-ink mb-1.5">
                  {step.label}
                </p>
                <p className="text-[12px] text-muted leading-snug">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile: Vertical stacked */}
        <div className="md:hidden space-y-0">
          {steps.map((step, i) => (
            <div key={step.label} className="flex items-start gap-4">
              {/* Vertical line + dot */}
              <div className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-xl bg-canvas border border-hairline/60 shadow-sm flex items-center justify-center shrink-0">
                  <step.icon
                    className="h-5 w-5 text-primary"
                    strokeWidth={1.5}
                  />
                </div>
                {i < steps.length - 1 && (
                  <div className="w-px h-8 bg-hairline/60 my-1" />
                )}
              </div>
              <div className="pt-2.5 pb-6">
                <p className="text-[14px] font-semibold text-ink mb-0.5">
                  {step.label}
                </p>
                <p className="text-[13px] text-muted">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
