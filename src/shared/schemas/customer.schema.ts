// shared/schemas/customer.schema.ts
import { z } from "zod";
import { PaginationSchema } from "./common.schema";

export const CreateCustomerSchema = z.object({
  name: z.string().min(1, "CUSTOMER_NAME_REQUIRED").max(255),
  phone: z.string().max(20).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
});

export const UpdateCustomerSchema = CreateCustomerSchema.partial();

export const CustomerQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
});

export type CreateCustomerInput = z.infer<typeof CreateCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof UpdateCustomerSchema>;
export type CustomerQuery = z.infer<typeof CustomerQuerySchema>;
