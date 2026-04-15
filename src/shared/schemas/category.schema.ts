// shared/schemas/category.schema.ts
import { z } from "zod";

export const CreateCategorySchema = z.object({
  name: z.string().min(1, "CATEGORY_NAME_REQUIRED").max(100),
});

export const UpdateCategorySchema = CreateCategorySchema.partial();

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof UpdateCategorySchema>;
