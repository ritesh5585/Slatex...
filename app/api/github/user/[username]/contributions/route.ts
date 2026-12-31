import { NextResponse } from "next/server";
import { getUserContributions, withGithubErrors } from "@/lib/github";
import { ownerSchema } from "@/lib/shared/validation";

export const GET = withGithubErrors(
  async (_req: Request, { params }: { params: Promise<{ username: string }> }) => {
    const { username } = await params;
    ownerSchema.parse(username);
    const data = await getUserContributions(username);
    return NextResponse.json(data);
  },
);
