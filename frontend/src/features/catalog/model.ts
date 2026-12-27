import { z } from "zod";

const serviceDetailsSchema = z.object({
  name: z.string(),
  description: z.string(),
});

export const serviceSchema = z.looseObject({
  ...serviceDetailsSchema.shape,
  id: z.string(),
  is_featured: z.boolean().default(false),
});
export const serviceListSchema = z.array(serviceSchema);

export type ServiceDetails = z.infer<typeof serviceDetailsSchema>;
export type Service = z.infer<typeof serviceSchema>;
