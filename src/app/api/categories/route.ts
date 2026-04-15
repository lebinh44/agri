// app/api/categories/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import { CreateCategorySchema } from "@/src/shared/schemas/category.schema";
import * as categoryService from "@/src/features/categories/services/category.service";

export async function GET() {
  try {
    await requireAuth();
    const categories = await categoryService.getCategories();
    return successResponse(categories);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = CreateCategorySchema.parse(body);
    const category = await categoryService.createCategory(input);
    return successResponse(category, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
