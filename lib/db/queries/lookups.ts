import { count, countDistinct } from "drizzle-orm";
import { cached } from "@/lib/cache";
import { db } from "../index";
import { lookups } from "../schema";

export async function recordLookup(kind: "user" | "repo", target: string) {
  try {
    await db.insert(lookups).values({ kind, target: target.toLowerCase() });
  } catch (e) {
    console.error("recordLookup failed", e);
  }
}

export async function getLookupStats() {
  const [row] = await db
    .select({ total: count(), unique: countDistinct(lookups.target) })
    .from(lookups);
  return row;
}

export const getCachedStats = () => cached("stats:v1:lookups", 600, getLookupStats);
