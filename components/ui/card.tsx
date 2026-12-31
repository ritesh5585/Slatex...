import * as React from "react";
import { cn } from "@/lib/shared/utils";

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-[12px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition-transform duration-200",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

export { Card };
