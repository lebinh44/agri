// app/api/users/change-password/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import { ChangePasswordSchema } from "@/src/shared/schemas/auth.schema";
import * as userService from "@/src/features/auth/services/user.service";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const input = ChangePasswordSchema.parse(body);
    const result = await userService.changePassword(user.id, input);
    return successResponse(result);
  } catch (e) {
    return handleApiError(e);
  }
}
