// shared/schemas/debt.schema.ts
import { z } from "zod";
import { PaginationSchema, DateRangeSchema } from "./common.schema";
import { ENTITY_TYPES } from "../constants/enums";

export const RecordDebtPaymentSchema = z.object({
  entityType: z.enum([ENTITY_TYPES.CUSTOMER, ENTITY_TYPES.SUPPLIER]),
  entityId: z.string().uuid("INVALID_ENTITY"),
  amount: z.number().positive("AMOUNT_MUST_BE_POSITIVE"),
  note: z.string().max(500).optional(),
});

export const DebtQuerySchema = PaginationSchema.merge(DateRangeSchema).extend({
  entityType: z.enum([ENTITY_TYPES.CUSTOMER, ENTITY_TYPES.SUPPLIER]).optional(),
  entityId: z.string().uuid().optional(),
});

export type RecordDebtPaymentInput = z.infer<typeof RecordDebtPaymentSchema>;
export type DebtQuery = z.infer<typeof DebtQuerySchema>;
