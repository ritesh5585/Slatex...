import { NextResponse } from "next/server";
import { getCommitHistory } from "@/lib/api/github";
import { withGithubErrors } from "@/lib/api/with-github-errors";
import { ownerSchema, repoSchema } from "@/lib/validation";

export const GET = withGithubErrors(
  async (req: Request, { params }: { params: Promise<{ owner: string; name: string }> }) => {
    const { owner, name } = await params;
    ownerSchema.parse(owner);
    repoSchema.parse(name);

    const { searchParams } = new URL(req.url);

    const raw = Number(searchParams.get("first") ?? 30);
    const first = Number.isInteger(raw) ? Math.min(Math.max(raw, 1), 100) : 30;

    const commits = await getCommitHistory(
      owner,
      name,
      first,
      searchParams.get("since") ?? undefined,
    );
    return NextResponse.json(commits);
  },
);
