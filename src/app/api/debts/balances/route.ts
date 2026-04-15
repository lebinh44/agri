// app/api/debts/balances/route.ts
import { NextRequest } from "next/server";
import {
  successResponse,
  handleApiError,
  errorResponse,
} from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as debtService from "@/src/features/debts/services/debt.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const entityType = req.nextUrl.searchParams.get("entityType");
    if (entityType !== "CUSTOMER" && entityType !== "SUPPLIER") {
      return errorResponse(
        "INVALID_ENTITY_TYPE",
        "entityType must be CUSTOMER or SUPPLIER",
        400
      );
    }
    const balances = await debtService.getAllDebtBalances(entityType);
    return successResponse(balances);
  } catch (e) {
    return handleApiError(e);
  }
}
