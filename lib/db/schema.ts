import { bigserial, index, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const lookups = pgTable(
  "lookups",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    kind: text("kind").$type<"user" | "repo">().notNull(),
    target: text("target").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("lookups_kind_target_idx").on(t.kind, t.target),
    index("lookups_created_at_idx").on(t.createdAt),
  ],
);
