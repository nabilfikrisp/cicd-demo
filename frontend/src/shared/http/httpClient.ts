import { errorResponseSchema } from "./model";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

class NetworkError extends Error {
  constructor(cause: unknown) {
    super("Could not connect. Check your connection and try again.", { cause });
    this.name = "NetworkError";
  }
}

function parseRetryAfter(header: string | null): number | undefined {
  const value = header?.trim();
  if (!value) return undefined;

  if (/^\d+$/.test(value)) {
    const seconds = Number(value);
    return Number.isSafeInteger(seconds) ? seconds : undefined;
  }

  if (!value.includes(":")) return undefined;
  const retryAt = Date.parse(value);
  return Number.isFinite(retryAt)
    ? Math.max(0, Math.ceil((retryAt - Date.now()) / 1_000))
    : undefined;
}

export function getRequestErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (error instanceof NetworkError) return error.message;
  if (!(error instanceof ApiError) || error.status !== 429) return fallback;

  const seconds = error.retryAfterSeconds;
  if (seconds === undefined) {
    return "Too many requests. Wait a moment, then try again.";
  }
  if (seconds === 0) return "Too many requests. Try again now.";

  const duration = seconds === 1 ? "1 second" : `${seconds} seconds`;
  return `Too many requests. Wait ${duration}, then try again.`;
}

export async function request(
  path: string,
  options: RequestInit,
): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(path, options);
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new NetworkError(error);
  }

  if (response.ok) return response;

  const result = errorResponseSchema.safeParse(
    await response.json().catch(() => null),
  );
  const message = result.success
    ? result.data.error
    : `The server returned HTTP ${response.status}. Please try again.`;
  throw new ApiError(
    response.status,
    message,
    parseRetryAfter(response.headers.get("Retry-After")),
  );
}

export async function readJson(
  path: string,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await request(path, { signal, cache: "no-store" });
  return response.json().catch(() => {
    throw new Error(
      "The server returned an unreadable response. Please try again.",
    );
  });
}
