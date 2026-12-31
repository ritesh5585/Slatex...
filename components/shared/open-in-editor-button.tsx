import { Code2 } from "lucide-react";
import { githubDevUrl } from "@/lib/shared/links";

interface Props {
  owner: string;
  repo: string;
  className?: string;
}

export function OpenInEditorButton({ owner, repo, className = "" }: Props) {
  return (
    <a
      href={githubDevUrl(owner, repo)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${owner}/${repo} in the web editor`}
      className={`flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/70 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white transition-all hover:bg-zinc-700/70 active:scale-95 sm:px-3 ${className}`}
    >
      <Code2 className="h-3 w-3 shrink-0" />
      <span className="hidden sm:inline">Open in editor</span>
      <span className="sm:hidden">Editor</span>
    </a>
  );
}
