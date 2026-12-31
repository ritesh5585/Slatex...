import { Card } from "@/components/ui/card";
import { BackButton } from "@/components/shared/back-button";
import { RetryButton } from "@/components/shared/retry-button";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

function ErrorPage({
  icon: Icon,
  iconClass,
  title,
  description,
  showRetry = true,
}: {
  icon: React.ElementType;
  iconClass: string;
  title: string;
  description: React.ReactNode;
  showRetry?: boolean;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#08090f] p-4 text-zinc-100">
      <ScrollReveal className="w-full max-w-md">
        <Card className="w-full space-y-4 border-zinc-800 bg-zinc-900/60 p-8 text-center backdrop-blur-xl">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ring-1 ${iconClass}`}
          >
            <Icon className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-white">{title}</h1>
            <p className="text-sm text-zinc-400">{description}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {showRetry && <RetryButton />}
            <BackButton />
          </div>
        </Card>
      </ScrollReveal>
    </main>
  );
}

export default ErrorPage;
