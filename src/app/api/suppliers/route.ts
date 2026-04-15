// app/api/suppliers/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import {
  CreateSupplierSchema,
  SupplierQuerySchema,
} from "@/src/shared/schemas/supplier.schema";
import * as supplierService from "@/src/features/suppliers/services/supplier.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const query = SupplierQuerySchema.parse(params);
    const result = await supplierService.getSuppliers(query);
    return successResponse(result.items, result.meta);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = CreateSupplierSchema.parse(body);
    const supplier = await supplierService.createSupplier(input);
    return successResponse(supplier, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
