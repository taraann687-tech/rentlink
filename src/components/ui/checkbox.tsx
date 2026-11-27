import * as React from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  description?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <label
        htmlFor={inputId}
        className={cn(
          "group flex cursor-pointer items-start gap-3 text-sm",
          props.disabled && "cursor-not-allowed opacity-60",
          className,
        )}
      >
        <span className="relative mt-0.5 inline-flex">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            className="peer size-5 shrink-0 appearance-none rounded-md border border-slate-300 bg-white transition checked:border-brand checked:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            {...props}
          />
          <Check
            aria-hidden
            className="pointer-events-none absolute left-0.5 top-0.5 size-4 scale-75 text-white opacity-0 transition peer-checked:scale-100 peer-checked:opacity-100"
          />
        </span>
        {(label || description) && (
          <span className="leading-5">
            {label ? <span className="font-medium text-ink">{label}</span> : null}
            {description ? (
              <span className="mt-0.5 block text-[13px] text-slate-500">{description}</span>
            ) : null}
          </span>
        )}
      </label>
    );
  },
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
