// lib/api-response.ts
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export type ApiSuccess<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

export type ApiError = {
  code: string;
  message: string;
  details?: unknown;
};

export function successResponse<T>(data: T, meta?: Record<string, unknown>, status = 200) {
  return NextResponse.json({ data, ...(meta ? { meta } : {}) }, { status });
}

export function errorResponse(code: string, message: string, status = 400) {
  return NextResponse.json({ code, message } satisfies ApiError, { status });
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    const firstError = error.errors[0];
    return errorResponse(firstError.message, "Validation failed", 422);
  }

  if (error instanceof ApiException) {
    return errorResponse(error.code, error.message, error.status);
  }

  console.error("[API Error]", error);
  return errorResponse("INTERNAL_ERROR", "Internal server error", 500);
}

// ─── Custom Exception ─────────────────────────────────────────────────────────

export class ApiException extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number = 400
  ) {
    super(message);
    this.name = "ApiException";
  }
}

export const Errors = {
  notFound: (resource: string) =>
    new ApiException(`${resource}_NOT_FOUND`, `${resource} not found`, 404),
  forbidden: () => new ApiException("FORBIDDEN", "Access denied", 403),
  unauthorized: () => new ApiException("UNAUTHORIZED", "Authentication required", 401),
  conflict: (code: string, msg: string) => new ApiException(code, msg, 409),
  badRequest: (code: string, msg: string) => new ApiException(code, msg, 400),
};
