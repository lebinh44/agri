// app/api/categories/[id]/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth, requireAdmin } from "@/src/lib/auth";
import { UpdateCategorySchema } from "@/src/shared/schemas/category.schema";
import * as categoryService from "@/src/features/categories/services/category.service";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const category = await categoryService.getCategoryById(params.id);
    return successResponse(category);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = UpdateCategorySchema.parse(body);
    const category = await categoryService.updateCategory(params.id, input);
    return successResponse(category);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    await categoryService.deleteCategory(params.id);
    return successResponse({ deleted: true });
  } catch (e) {
    return handleApiError(e);
  }
}
