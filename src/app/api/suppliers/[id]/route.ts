// app/api/suppliers/[id]/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import { UpdateSupplierSchema } from "@/src/shared/schemas/supplier.schema";
import * as supplierService from "@/src/features/suppliers/services/supplier.service";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const [supplier, debtBalance] = await Promise.all([
      supplierService.getSupplierById(params.id),
      supplierService.getSupplierDebtBalance(params.id),
    ]);
    return successResponse({ ...supplier, debtBalance });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = UpdateSupplierSchema.parse(body);
    const supplier = await supplierService.updateSupplier(params.id, input);
    return successResponse(supplier);
  } catch (e) {
    return handleApiError(e);
  }
}
