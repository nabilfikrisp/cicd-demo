import { readJson } from "@/shared/http/httpClient";
import { versionSchema, type Version } from "./model";

export async function getVersion(signal: AbortSignal): Promise<Version> {
  const result = versionSchema.safeParse(
    await readJson("/api/version", signal),
  );
  if (!result.success) {
    throw new Error("The server returned invalid version details.");
  }
  return result.data;
}
