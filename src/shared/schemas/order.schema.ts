// shared/schemas/order.schema.ts
import { z } from "zod";
import { PaginationSchema, DateRangeSchema } from "./common.schema";
import { PAYMENT_METHODS, ORDER_STATUSES } from "../constants/enums";

export const OrderItemInputSchema = z.object({
  productId: z.string().uuid("INVALID_PRODUCT"),
  quantity: z.number().int().positive("QUANTITY_MUST_BE_POSITIVE"),
  price: z.number().positive("PRICE_MUST_BE_POSITIVE"),
});

export const CreateOrderSchema = z.object({
  customerId: z.string().uuid("INVALID_CUSTOMER").optional().nullable(),
  paymentMethod: z.nativeEnum(
    Object.fromEntries(Object.entries(PAYMENT_METHODS)) as typeof PAYMENT_METHODS,
    { errorMap: () => ({ message: "INVALID_PAYMENT_METHOD" }) }
  ),
  items: z.array(OrderItemInputSchema).min(1, "ORDER_ITEMS_REQUIRED"),
  paidAmount: z.number().min(0).optional(),
});

export const OrderQuerySchema = PaginationSchema.merge(DateRangeSchema).extend({
  customerId: z.string().uuid().optional(),
  status: z.enum([ORDER_STATUSES.COMPLETED, ORDER_STATUSES.CANCELLED]).optional(),
  paymentMethod: z
    .enum([PAYMENT_METHODS.CASH, PAYMENT_METHODS.TRANSFER, PAYMENT_METHODS.DEBT])
    .optional(),
});

export const CancelOrderSchema = z.object({
  reason: z.string().max(500).optional(),
});

export type OrderItemInput = z.infer<typeof OrderItemInputSchema>;
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type OrderQuery = z.infer<typeof OrderQuerySchema>;
