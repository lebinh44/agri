// app/api/products/[id]/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth, requireAdmin } from "@/src/lib/auth";
import { UpdateProductSchema } from "@/src/shared/schemas/product.schema";
import * as productService from "@/src/features/products/services/product.service";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const product = await productService.getProductById(params.id);
    return successResponse(product);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = UpdateProductSchema.parse(body);
    const product = await productService.updateProduct(params.id, input);
    return successResponse(product);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    await productService.deleteProduct(params.id);
    return successResponse({ deleted: true });
  } catch (e) {
    return handleApiError(e);
  }
}
