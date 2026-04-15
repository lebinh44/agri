// features/auth/services/user.service.ts
import { prisma } from "@/src/lib/prisma";
import { ApiException, Errors } from "@/src/lib/api-response";
import bcrypt from "bcryptjs";
import type {
  CreateUserInput,
  ChangePasswordInput,
} from "@/src/shared/schemas/auth.schema";

export async function getUsers() {
  return prisma.user.findMany({
    select: { id: true, username: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createUser(input: CreateUserInput) {
  const existing = await prisma.user.findUnique({
    where: { username: input.username },
  });
  if (existing)
    throw new ApiException("USERNAME_TAKEN", "Username is already taken", 409);

  const hashedPassword = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      username: input.username,
      password: hashedPassword,
      role: input.role,
    },
    select: { id: true, username: true, role: true, createdAt: true },
  });

  return user;
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw Errors.notFound("USER");

  const isValid = await bcrypt.compare(input.currentPassword, user.password);
  if (!isValid)
    throw new ApiException(
      "INVALID_PASSWORD",
      "Current password is incorrect",
      400
    );

  const hashedPassword = await bcrypt.hash(input.newPassword, 12);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return { success: true };
}

export async function deleteUser(id: string, requestingUserId: string) {
  if (id === requestingUserId) {
    throw new ApiException(
      "CANNOT_DELETE_SELF",
      "Cannot delete your own account",
      400
    );
  }
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw Errors.notFound("USER");
  await prisma.user.delete({ where: { id } });
  return { deleted: true };
}
