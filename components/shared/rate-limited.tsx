import { Clock } from "lucide-react";
import ErrorPage from "@/components/shared/Error";

interface RateLimitedProps {
  retryAfter: number; // seconds
  isAnonymous?: boolean;
}

export function RateLimited({ retryAfter, isAnonymous = true }: RateLimitedProps) {
  const mins = Math.ceil(retryAfter / 60);
  const resetText = `Resets in ~${mins} min${mins !== 1 ? "s" : ""}.`;
  const description = isAnonymous
    ? `${resetText} Try again later, or sign in with GitHub for a higher limit.`
    : `${resetText} Please try again after the limit resets.`;

  return (
    <ErrorPage
      icon={Clock}
      iconClass="bg-amber-500/10 text-amber-400 ring-amber-500/20"
      title="Too Many Requests"
      description={description}
    />
  );
}
