// app/api/orders/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import {
  CreateOrderSchema,
  OrderQuerySchema,
} from "@/src/shared/schemas/order.schema";
import * as orderService from "@/src/features/orders/services/order.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const query = OrderQuerySchema.parse(params);
    const result = await orderService.getOrders(query);
    return successResponse(result.items, result.meta);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = CreateOrderSchema.parse(body);
    const order = await orderService.createOrder(input);
    return successResponse(order, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
