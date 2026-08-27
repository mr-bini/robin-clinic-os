import Link from "next/link";
import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "@/lib/use-intersection-observer";

interface CtaSectionProps {
  className?: string;
}

export function CtaSection({ className }: CtaSectionProps) {
  const [ref, isVisible] = useIntersectionObserver();

  return (
    <section
      className={cn(
        "relative bg-[#0a0b0d] overflow-hidden",
        className
      )}
    >
      {/* Subtle gradient effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,_var(--color-primary)_0%,_transparent_50%)] opacity-10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,_var(--color-primary)_0%,_transparent_40%)] opacity-5" />

      <div
        ref={ref}
        className={cn(
          "relative mx-auto max-w-[1280px] w-[calc(100%-48px)] py-28 md:py-36 text-center",
          "transition-all duration-700 ease-out",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}
      >
        <h2 className="text-[36px] md:text-[48px] font-semibold text-on-dark tracking-tight leading-[1.1]">
          Ready to modernize your clinic?
        </h2>
        <p className="mt-5 text-[17px] text-on-dark-soft max-w-lg mx-auto leading-relaxed">
          Join clinics across Ethiopia already moving from fragmented workflows
          to one connected platform.
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <Link
            href="/auth/register"
            className="inline-flex items-center justify-center h-12 px-7 bg-primary text-on-primary text-[14px] font-semibold rounded-lg hover:bg-primary-active transition-all duration-200 shadow-lg shadow-primary/25"
          >
            Start Free Trial
          </Link>
          <Link
            href="/auth/login"
            className="inline-flex items-center justify-center h-12 px-7 bg-transparent text-on-dark text-[14px] font-medium rounded-lg border border-white/15 hover:bg-white/5 transition-all duration-200"
          >
            Sign In
          </Link>
        </div>
        <p className="mt-5 text-[13px] text-on-dark-soft/70">
          Simple setup &middot; Powerful tools &middot; Built for clinics
        </p>
      </div>
    </section>
  );
}
