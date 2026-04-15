// app/api/dashboard/revenue/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as dashboardService from "@/src/features/dashboard/services/dashboard.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const days = Number(req.nextUrl.searchParams.get("days") ?? 30);
    const data = await dashboardService.getRevenueByDay(Math.min(days, 365));
    return successResponse(data);
  } catch (e) {
    return handleApiError(e);
  }
}
