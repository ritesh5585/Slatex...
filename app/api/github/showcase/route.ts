import { NextResponse } from "next/server";
import { getShowcaseData } from "@/lib/api/github";
import { withGithubErrors } from "@/lib/api/with-github-errors";

export const GET = withGithubErrors(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const rawIndex = searchParams.get("index");
  const index = rawIndex !== null && rawIndex !== "" ? Number(rawIndex) : undefined;

  const data = await getShowcaseData(index);
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
});
