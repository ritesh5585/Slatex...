import { cn } from "@/lib/shared/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("shimmer rounded-[8px]", className)} {...props} />;
}

export { Skeleton };
