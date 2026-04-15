// app/api/debts/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import { DebtQuerySchema } from "@/src/shared/schemas/debt.schema";
import * as debtService from "@/src/features/debts/services/debt.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const query = DebtQuerySchema.parse(params);
    const result = await debtService.getDebtTransactions(query);
    return successResponse(result.items, result.meta);
  } catch (e) {
    return handleApiError(e);
  }
}
