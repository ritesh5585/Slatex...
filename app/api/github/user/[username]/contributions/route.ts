import { NextResponse } from "next/server";
import { getUserContributions } from "@/lib/api/github";
import { withGithubErrors } from "@/lib/api/with-github-errors";
import { ownerSchema } from "@/lib/validation";

export const GET = withGithubErrors(
  async (_req: Request, { params }: { params: Promise<{ username: string }> }) => {
    const { username } = await params;
    ownerSchema.parse(username);
    const data = await getUserContributions(username);
    return NextResponse.json(data);
  },
);
