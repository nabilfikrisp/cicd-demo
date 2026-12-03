import { z } from "zod";

export const versionSchema = z.object({
  version: z.string(),
  commit: z.string(),
});

export type Version = z.infer<typeof versionSchema>;
