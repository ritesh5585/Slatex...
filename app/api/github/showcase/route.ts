import { NextResponse } from "next/server";
import { getShowcaseData, withGithubErrors } from "@/lib/github";

export const GET = withGithubErrors(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const rawIndex = searchParams.get("index");
  const index = rawIndex !== null && rawIndex !== "" ? Number(rawIndex) : undefined;
  const exclude = searchParams.get("exclude") ?? undefined;

  const data = await getShowcaseData(index, exclude);
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
});
