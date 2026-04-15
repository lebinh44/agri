// shared/schemas/auth.schema.ts
import { z } from "zod";

export const LoginSchema = z.object({
  username: z.string().min(1, "USERNAME_REQUIRED"),
  password: z.string().min(1, "PASSWORD_REQUIRED"),
});

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "CURRENT_PASSWORD_REQUIRED"),
    newPassword: z.string().min(6, "PASSWORD_TOO_SHORT"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "PASSWORDS_DO_NOT_MATCH",
    path: ["confirmPassword"],
  });

export const CreateUserSchema = z.object({
  username: z.string().min(3, "USERNAME_TOO_SHORT").max(50),
  password: z.string().min(6, "PASSWORD_TOO_SHORT"),
  role: z.enum(["ADMIN", "STAFF"]).default("STAFF"),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
