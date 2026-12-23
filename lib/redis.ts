import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (Boolean(url) !== Boolean(token)) {
  throw new Error("Set both Upstash variables, or neither");
}

export const redis = url && token ? new Redis({ url, token }) : null;
