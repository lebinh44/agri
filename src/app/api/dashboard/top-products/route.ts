// app/api/dashboard/top-products/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as dashboardService from "@/src/features/dashboard/services/dashboard.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const limit = Number(req.nextUrl.searchParams.get("limit") ?? 10);
    const data = await dashboardService.getTopProducts(Math.min(limit, 50));
    return successResponse(data);
  } catch (e) {
    return handleApiError(e);
  }
}
