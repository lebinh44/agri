// app/api/imports/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import {
  CreateImportSchema,
  ImportQuerySchema,
} from "@/src/shared/schemas/import.schema";
import * as importService from "@/src/features/imports/services/import.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const query = ImportQuerySchema.parse(params);
    const result = await importService.getImports(query);
    return successResponse(result.items, result.meta);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = CreateImportSchema.parse(body);
    const imp = await importService.createImport(input);
    return successResponse(imp, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
