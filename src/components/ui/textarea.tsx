import * as React from "react";
import { cn } from "@/lib/utils";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-ink mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            "w-full px-4 py-3 text-base bg-canvas text-ink",
            "border border-hairline rounded-xl min-h-[80px] resize-y",
            "placeholder:text-muted-soft",
            "transition-all duration-150",
            "focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface-soft",
            error && "border-semantic-down focus:ring-semantic-down focus:border-semantic-down",
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-semantic-down">{error}</p>
        )}
        {hint && !error && (
          <p className="mt-1 text-sm text-muted">{hint}</p>
        )}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea, type TextareaProps };
