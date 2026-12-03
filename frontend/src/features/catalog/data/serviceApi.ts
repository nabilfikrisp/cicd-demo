import { readJson, request } from "@/shared/http/httpClient";
import {
  serviceListSchema,
  serviceSchema,
  type Service,
  type ServiceDetails,
} from "../model";

export async function listServices(signal: AbortSignal): Promise<Service[]> {
  const result = serviceListSchema.safeParse(
    await readJson("/api/services", signal),
  );
  if (!result.success) {
    throw new Error(
      "The server returned an invalid service list. Please try again.",
    );
  }
  return result.data;
}

export async function createService(details: ServiceDetails): Promise<Service> {
  const response = await request("/api/services", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(details),
  });
  const result = serviceSchema.safeParse(await response.json());
  if (!result.success) {
    throw new Error("The server returned invalid service details.");
  }
  return result.data;
}
