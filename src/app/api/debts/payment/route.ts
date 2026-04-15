// app/api/debts/payment/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import { RecordDebtPaymentSchema } from "@/src/shared/schemas/debt.schema";
import * as debtService from "@/src/features/debts/services/debt.service";

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = RecordDebtPaymentSchema.parse(body);
    const result = await debtService.recordDebtPayment(input);
    return successResponse(result, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
