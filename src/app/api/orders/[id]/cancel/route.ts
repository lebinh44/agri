// app/api/orders/[id]/cancel/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as orderService from "@/src/features/orders/services/order.service";

type Params = { params: { id: string } };

export async function POST(_req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const order = await orderService.cancelOrder(params.id);
    return successResponse(order);
  } catch (e) {
    return handleApiError(e);
  }
}
