// app/api/users/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAdmin } from "@/src/lib/auth";
import { CreateUserSchema } from "@/src/shared/schemas/auth.schema";
import * as userService from "@/src/features/auth/services/user.service";

export async function GET() {
  try {
    await requireAdmin();
    const users = await userService.getUsers();
    return successResponse(users);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const input = CreateUserSchema.parse(body);
    const user = await userService.createUser(input);
    return successResponse(user, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
