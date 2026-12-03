import { z } from "zod";

export const SERVICE_NAME_LIMIT = 200;
export const SERVICE_DESCRIPTION_LIMIT = 1_000;

export function countCharacters(value: string) {
  return [...value].length;
}

export const serviceDetailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a service name.")
    .refine(
      (name) => countCharacters(name) <= SERVICE_NAME_LIMIT,
      "Use 200 characters or fewer for the service name.",
    ),
  description: z
    .string()
    .trim()
    .refine(
      (description) =>
        countCharacters(description) <= SERVICE_DESCRIPTION_LIMIT,
      "Use 1,000 characters or fewer for the description.",
    ),
});
