import { NextResponse } from "next/server";
import { sanitizeErrorMessage } from "./helpers";
import type { ApiErrorResponse } from "./types";

export function jsonCached<T>(
  data: T,
  sMaxAgeSeconds: number,
  staleWhileRevalidateSeconds: number
): NextResponse<T> {
  return NextResponse.json(data, {
    status: 200,
    headers: {
      "Cache-Control": `public, s-maxage=${sMaxAgeSeconds}, stale-while-revalidate=${staleWhileRevalidateSeconds}`,
    },
  });
}

export function jsonError(
  error: string,
  code: string,
  status: number
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    { error: sanitizeErrorMessage(error), code },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export function handleUpstreamError(
  err: unknown,
  fallbackMessage: string
): NextResponse<ApiErrorResponse> {
  const rawMessage = err instanceof Error ? err.message : fallbackMessage;
  const safeMessage = sanitizeErrorMessage(rawMessage);
  const isTimeout =
    err instanceof Error &&
    (err.name === "TimeoutError" || err.name === "AbortError");

  return jsonError(
    isTimeout ? `${fallbackMessage} (waktu tunggu habis).` : safeMessage,
    isTimeout ? "UPSTREAM_TIMEOUT" : "UPSTREAM_ERROR",
    isTimeout ? 504 : 502
  );
}
