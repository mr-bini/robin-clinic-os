import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "@/lib/use-intersection-observer";

interface StatCardProps {
  value: string;
  label: string;
  className?: string;
}

export function StatCard({ value, label, className }: StatCardProps) {
  const [ref, isVisible] = useIntersectionObserver();

  return (
    <div
      ref={ref}
      className={cn(
        "text-center transition-all duration-700 ease-out",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
        className
      )}
    >
      <p className="text-[40px] md:text-[48px] font-semibold text-ink tracking-tight leading-none">
        {value}
      </p>
      <p className="mt-2 text-[15px] text-body">{label}</p>
    </div>
  );
}
