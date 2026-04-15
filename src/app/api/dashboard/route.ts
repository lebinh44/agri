// app/api/dashboard/route.ts
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as dashboardService from "@/src/features/dashboard/services/dashboard.service";

export async function GET() {
  try {
    await requireAuth();
    const stats = await dashboardService.getDashboardStats();
    return successResponse(stats);
  } catch (e) {
    return handleApiError(e);
  }
}
