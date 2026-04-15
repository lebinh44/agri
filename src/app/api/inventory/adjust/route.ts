// app/api/inventory/adjust/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import { AdjustInventorySchema } from "@/src/shared/schemas/inventory.schema";
import * as inventoryService from "@/src/features/inventory/services/inventory.service";

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = AdjustInventorySchema.parse(body);
    const result = await inventoryService.adjustInventory(input);
    return successResponse(result);
  } catch (e) {
    return handleApiError(e);
  }
}
