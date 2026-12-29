CREATE TABLE "lookups" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"target" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "lookups_kind_target_idx" ON "lookups" USING btree ("kind","target");--> statement-breakpoint
CREATE INDEX "lookups_created_at_idx" ON "lookups" USING btree ("created_at");