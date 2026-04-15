// app/api/inventory/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as inventoryService from "@/src/features/inventory/services/inventory.service";

export async function GET() {
  try {
    await requireAuth();
    const items = await inventoryService.getInventoryList();
    return successResponse(items);
  } catch (e) {
    return handleApiError(e);
  }
}
