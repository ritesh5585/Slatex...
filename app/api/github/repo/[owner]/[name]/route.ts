import { NextResponse } from "next/server";
import { getRepo } from "@/lib/api/github";
import { withGithubErrors } from "@/lib/api/with-github-errors";
import { ownerSchema, repoSchema } from "@/lib/validation";

export const GET = withGithubErrors(
  async (_req: Request, { params }: { params: Promise<{ owner: string; name: string }> }) => {
    const { owner, name } = await params;
    ownerSchema.parse(owner);
    repoSchema.parse(name);
    const repo = await getRepo(owner, name);
    return NextResponse.json(repo);
  },
);
