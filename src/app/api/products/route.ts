// app/api/products/route.ts
import { NextRequest } from "next/server";
import {
  successResponse,
  errorResponse,
  handleApiError,
} from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import {
  CreateProductSchema,
  ProductQuerySchema,
} from "@/src/shared/schemas/product.schema";
import * as productService from "@/src/features/products/services/product.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const query = ProductQuerySchema.parse(params);
    const result = await productService.getProducts(query);
    return successResponse(result.items, result.meta);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = CreateProductSchema.parse(body);
    const product = await productService.createProduct(input);
    return successResponse(product, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
