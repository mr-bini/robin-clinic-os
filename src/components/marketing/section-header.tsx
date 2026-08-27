import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "@/lib/use-intersection-observer";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
  dark?: boolean;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
  className,
  dark = false,
}: SectionHeaderProps) {
  const [ref, isVisible] = useIntersectionObserver();

  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-700 ease-out",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
        align === "center" ? "text-center max-w-2xl mx-auto" : "max-w-2xl",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "text-[12px] font-semibold tracking-[0.15em] uppercase mb-4",
            dark ? "text-primary" : "text-primary"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "text-[32px] md:text-[40px] font-semibold tracking-tight leading-[1.15]",
          dark ? "text-on-dark" : "text-ink"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-5 text-[17px] leading-relaxed max-w-xl",
            align === "center" ? "mx-auto" : "",
            dark ? "text-on-dark-soft" : "text-body"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
