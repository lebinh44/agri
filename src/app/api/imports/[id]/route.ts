// app/api/imports/[id]/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as importService from "@/src/features/imports/services/import.service";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const imp = await importService.getImportById(params.id);
    return successResponse(imp);
  } catch (e) {
    return handleApiError(e);
  }
}
