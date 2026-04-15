// app/api/inventory/transactions/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import { InventoryTxQuerySchema } from "@/src/shared/schemas/inventory.schema";
import * as inventoryService from "@/src/features/inventory/services/inventory.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const query = InventoryTxQuerySchema.parse(params);
    const result = await inventoryService.getInventoryTransactions(query);
    return successResponse(result.items, result.meta);
  } catch (e) {
    return handleApiError(e);
  }
}
