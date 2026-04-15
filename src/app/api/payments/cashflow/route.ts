// app/api/payments/cashflow/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as paymentService from "@/src/features/payments/services/payment.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const from = req.nextUrl.searchParams.get("from") ?? undefined;
    const to = req.nextUrl.searchParams.get("to") ?? undefined;
    const summary = await paymentService.getCashflowSummary(from, to);
    return successResponse(summary);
  } catch (e) {
    return handleApiError(e);
  }
}
