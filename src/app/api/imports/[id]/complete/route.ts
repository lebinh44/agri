// app/api/imports/[id]/complete/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import * as importService from "@/src/features/imports/services/import.service";

type Params = { params: { id: string } };

export async function POST(_req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const imp = await importService.completeImport(params.id);
    return successResponse(imp);
  } catch (e) {
    return handleApiError(e);
  }
}
