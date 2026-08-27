"use client";

import { MarketingNav } from "@/components/marketing/marketing-nav";
import { HeroProductPreview } from "@/components/marketing/hero-product-preview";
import { StatCard } from "@/components/marketing/stat-card";
import { SectionHeader } from "@/components/marketing/section-header";
import { FeatureCard } from "@/components/marketing/feature-card";
import { WorkflowSection } from "@/components/marketing/workflow-section";
import { WhySection } from "@/components/marketing/why-section";
import { SecuritySection } from "@/components/marketing/security-section";
import { CtaSection } from "@/components/marketing/cta-section";
import { Footer } from "@/components/marketing/footer";
import {
  Users,
  Calendar,
  ClipboardList,
  FlaskConical,
  Pill,
  CreditCard,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen w-full max-w-none bg-canvas">
      <MarketingNav />

      {/* ─── Hero (Two-Column on Desktop) ───────────────────────── */}
      <section className="relative w-full pt-[72px] overflow-hidden">
        <div className="relative bg-canvas">
          {/* Subtle radial gradient behind hero */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,_var(--color-primary)_0%,_transparent_55%)] opacity-[0.04] pointer-events-none" />

          <div className="relative mx-auto max-w-[1280px] w-[calc(100%-48px)] py-20 md:py-28 lg:py-32">
            {/* Two-column grid on desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-12 lg:gap-16 items-center">
              {/* Left: Text Content */}
              <div className="max-w-[560px]">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 bg-primary/6 border border-primary/10 rounded-full px-4 py-1.5 mb-8">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  <span className="text-[12px] text-primary font-medium">
                    Built for Ethiopian Clinics
                  </span>
                </div>

                {/* Headline */}
                <h1 className="text-[40px] sm:text-[52px] lg:text-[68px] font-bold text-ink leading-[1.05] tracking-[-0.04em]">
                  The operating system for modern clinics.
                </h1>

                {/* Subtext */}
                <p className="mt-6 text-[18px] lg:text-[20px] text-body leading-[1.6]">
                  Replace fragmented paper workflows with one unified platform
                  for patients, appointments, laboratory, pharmacy, billing,
                  and more.
                </p>

                {/* CTAs */}
                <div className="mt-10 flex flex-wrap gap-3">
                  <a
                    href="/auth/register"
                    className="inline-flex items-center justify-center h-12 px-7 bg-primary text-on-primary text-[14px] font-semibold rounded-lg hover:bg-primary-active transition-all duration-200 shadow-lg shadow-primary/20"
                  >
                    Start Free Trial
                    <span className="ml-2">&rarr;</span>
                  </a>
                  <a
                    href="/auth/login"
                    className="inline-flex items-center justify-center h-12 px-7 bg-canvas text-ink text-[14px] font-medium rounded-lg border border-hairline hover:bg-surface-soft transition-all duration-200"
                  >
                    Sign In
                  </a>
                </div>

                {/* Trust statement */}
                <p className="mt-5 text-[13px] text-muted">
                  No credit card required &middot; Setup in minutes &middot;
                  Built for Ethiopian healthcare
                </p>
              </div>

              {/* Right: Dashboard Preview */}
              <div className="relative">
                {/* Glow behind */}
                <div className="absolute -inset-12 bg-[radial-gradient(ellipse_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-[0.06] blur-3xl pointer-events-none" />
                <HeroProductPreview />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Statistics ────────────────────────────────────────── */}
      <section className="border-y border-hairline/50 bg-surface-soft/40">
        <div className="mx-auto max-w-[1280px] w-[calc(100%-48px)] py-14 md:py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className={
                  i < stats.length - 1
                    ? "md:border-r md:border-hairline/40"
                    : ""
                }
              >
                <StatCard value={stat.value} label={stat.label} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ──────────────────────────────────────────── */}
      <section className="py-28 md:py-36" id="features">
        <div className="mx-auto max-w-[1280px] w-[calc(100%-48px)]">
          <SectionHeader
            eyebrow="Platform"
            title="Everything your clinic needs to run better."
            description="A complete platform designed around the way Ethiopian clinics actually work."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-16">
            {features.map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                category={feature.category}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Workflow ──────────────────────────────────────────── */}
      <WorkflowSection />

      {/* ─── Why Robin Clinic OS ───────────────────────────────── */}
      <WhySection />

      {/* ─── Security ──────────────────────────────────────────── */}
      <SecuritySection />

      {/* ─── CTA ───────────────────────────────────────────────── */}
      <CtaSection />

      {/* ─── Footer ────────────────────────────────────────────── */}
      <Footer />
    </div>
  );
}

const stats = [
  { value: "500+", label: "Clinics" },
  { value: "50K+", label: "Patients Managed" },
  { value: "99.9%", label: "Uptime" },
  { value: "24/7", label: "Support" },
];

const features = [
  {
    icon: Users,
    category: "Patients",
    title: "Patient Management",
    description:
      "Register patients, manage medical history, MRNs, appointments, and patient records.",
  },
  {
    icon: Calendar,
    category: "Scheduling",
    title: "Queue & Appointments",
    description:
      "Real-time queue management with token generation, doctor scheduling, and room assignment.",
  },
  {
    icon: ClipboardList,
    category: "Clinical",
    title: "EMR & Prescriptions",
    description:
      "SOAP-style clinical documentation, digital prescriptions, and integrated laboratory ordering.",
  },
  {
    icon: FlaskConical,
    category: "Laboratory",
    title: "Laboratory",
    description:
      "Manage test orders, sample collection, results, verification, and abnormal-result flagging.",
  },
  {
    icon: Pill,
    category: "Pharmacy",
    title: "Pharmacy & Inventory",
    description:
      "Track medicine inventory, batches, expiry dates, dispensing, and low-stock alerts.",
  },
  {
    icon: CreditCard,
    category: "Finance",
    title: "Billing & Finance",
    description:
      "Generate invoices, collect payments, track expenses, and manage financial reports.",
  },
];
