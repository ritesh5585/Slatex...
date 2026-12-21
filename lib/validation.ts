import { z } from "zod";

export const ownerSchema = z.string().regex(/^[a-z\d][a-z\d-]{0,38}$/i);
export const repoSchema = z
  .string()
  .regex(/^[\w.-]{1,100}$/)
  .refine((name) => name !== "." && name !== "..");
