// shared/schemas/import.schema.ts
import { z } from "zod";
import { PaginationSchema, DateRangeSchema } from "./common.schema";
import { IMPORT_STATUSES } from "../constants/enums";

export const ImportItemInputSchema = z.object({
  productId: z.string().uuid("INVALID_PRODUCT"),
  quantity: z.number().int().positive("QUANTITY_MUST_BE_POSITIVE"),
  importPrice: z.number().positive("PRICE_MUST_BE_POSITIVE"),
});

export const CreateImportSchema = z.object({
  supplierId: z.string().uuid("INVALID_SUPPLIER"),
  items: z.array(ImportItemInputSchema).min(1, "IMPORT_ITEMS_REQUIRED"),
});

export const UpdateImportStatusSchema = z.object({
  status: z.enum([IMPORT_STATUSES.COMPLETED, IMPORT_STATUSES.CANCELLED]),
});

export const ImportQuerySchema = PaginationSchema.merge(DateRangeSchema).extend({
  supplierId: z.string().uuid().optional(),
  status: z
    .enum([IMPORT_STATUSES.PENDING, IMPORT_STATUSES.COMPLETED, IMPORT_STATUSES.CANCELLED])
    .optional(),
});

export type ImportItemInput = z.infer<typeof ImportItemInputSchema>;
export type CreateImportInput = z.infer<typeof CreateImportSchema>;
export type ImportQuery = z.infer<typeof ImportQuerySchema>;
