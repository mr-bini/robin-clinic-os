import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "@/lib/use-intersection-observer";

interface FeatureCardProps {
  icon: LucideIcon;
  category: string;
  title: string;
  description: string;
  href?: string;
  className?: string;
}

export function FeatureCard({
  icon: Icon,
  category,
  title,
  description,
  href = "#",
  className,
}: FeatureCardProps) {
  const [ref, isVisible] = useIntersectionObserver();

  return (
    <div
      ref={ref}
      className={cn(
        "group relative bg-canvas border border-hairline/60 rounded-[18px] p-8 min-h-[210px] flex flex-col transition-all duration-300",
        "hover:shadow-elevated-lg hover:border-primary/15 hover:-translate-y-1",
        "duration-700 ease-out",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
        className
      )}
    >
      <div className="flex items-center gap-3 mb-5">
        <div className="h-12 w-12 rounded-xl bg-surface-soft group-hover:bg-primary/8 flex items-center justify-center transition-colors duration-200">
          <Icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
        </div>
        <span className="text-[12px] font-medium text-muted uppercase tracking-wider">
          {category}
        </span>
      </div>
      <h3 className="text-[18px] font-semibold text-ink mb-2.5 tracking-tight">
        {title}
      </h3>
      <p className="text-[15px] text-body leading-relaxed mb-6 flex-1">
        {description}
      </p>
      <a
        href={href}
        className="inline-flex items-center gap-1.5 text-[14px] font-medium text-primary group-hover:gap-2.5 transition-all duration-200"
      >
        Learn more
        <ArrowRight className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
