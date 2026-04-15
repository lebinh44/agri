// app/api/users/[id]/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAdmin } from "@/src/lib/auth";
import * as userService from "@/src/features/auth/services/user.service";

type Params = { params: { id: string } };

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const admin = await requireAdmin();
    const result = await userService.deleteUser(params.id, admin.id);
    return successResponse(result);
  } catch (e) {
    return handleApiError(e);
  }
}
