import { getEnv } from "@/lib/shared/env";

export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    getEnv();
  }
}
