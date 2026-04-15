// shared/schemas/supplier.schema.ts
import { z } from "zod";
import { PaginationSchema } from "./common.schema";

export const CreateSupplierSchema = z.object({
  name: z.string().min(1, "SUPPLIER_NAME_REQUIRED").max(255),
  phone: z.string().max(20).optional().nullable(),
});

export const UpdateSupplierSchema = CreateSupplierSchema.partial();

export const SupplierQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
});

export type CreateSupplierInput = z.infer<typeof CreateSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof UpdateSupplierSchema>;
export type SupplierQuery = z.infer<typeof SupplierQuerySchema>;
