// shared/schemas/product.schema.ts
import { z } from "zod";
import { PaginationSchema } from "./common.schema";

export const CreateProductSchema = z.object({
  name: z.string().min(1, "PRODUCT_NAME_REQUIRED").max(255),
  categoryId: z.string().uuid("INVALID_CATEGORY").optional().nullable(),
  unit: z.string().max(50).optional().nullable(),
  retailPrice: z.number().positive("PRICE_MUST_BE_POSITIVE").optional().nullable(),
  wholesalePrice: z.number().positive("PRICE_MUST_BE_POSITIVE").optional().nullable(),
  importPrice: z.number().positive("PRICE_MUST_BE_POSITIVE").optional().nullable(),
  minStock: z.number().int().min(0).default(0),
});

export const UpdateProductSchema = CreateProductSchema.partial();

export const ProductQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  lowStock: z.coerce.boolean().optional(),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
export type ProductQuery = z.infer<typeof ProductQuerySchema>;
