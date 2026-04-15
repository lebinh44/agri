// app/api/payments/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import {
  CreatePaymentSchema,
  PaymentQuerySchema,
} from "@/src/shared/schemas/payment.schema";
import * as paymentService from "@/src/features/payments/services/payment.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const query = PaymentQuerySchema.parse(params);
    const result = await paymentService.getPayments(query);
    return successResponse(result.items, result.meta);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = CreatePaymentSchema.parse(body);
    const payment = await paymentService.createPayment(input);
    return successResponse(payment, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
