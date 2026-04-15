// shared/schemas/payment.schema.ts
import { z } from "zod";
import { PaginationSchema, DateRangeSchema } from "./common.schema";
import { PAYMENT_METHODS, PAYMENT_TYPES } from "../constants/enums";

export const CreatePaymentSchema = z.object({
  type: z.enum([PAYMENT_TYPES.INCOME, PAYMENT_TYPES.EXPENSE]),
  amount: z.number().positive("AMOUNT_MUST_BE_POSITIVE"),
  method: z.enum([PAYMENT_METHODS.CASH, PAYMENT_METHODS.TRANSFER]),
  referenceType: z.string().optional(),
  referenceId: z.string().uuid().optional(),
  note: z.string().max(500).optional(),
});

export const PaymentQuerySchema = PaginationSchema.merge(DateRangeSchema).extend({
  type: z.enum([PAYMENT_TYPES.INCOME, PAYMENT_TYPES.EXPENSE]).optional(),
  method: z.enum([PAYMENT_METHODS.CASH, PAYMENT_METHODS.TRANSFER]).optional(),
});

export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;
export type PaymentQuery = z.infer<typeof PaymentQuerySchema>;
