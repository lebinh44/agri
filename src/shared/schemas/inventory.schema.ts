// shared/schemas/inventory.schema.ts
import { z } from "zod";
import { PaginationSchema, DateRangeSchema } from "./common.schema";
import { INVENTORY_TX_TYPES } from "../constants/enums";

export const AdjustInventorySchema = z.object({
  productId: z.string().uuid("INVALID_PRODUCT"),
  quantity: z.number().int({ message: "QUANTITY_MUST_BE_INTEGER" }),
  note: z.string().max(500).optional(),
});

export const InventoryTxQuerySchema = PaginationSchema.merge(DateRangeSchema).extend({
  productId: z.string().uuid().optional(),
  type: z
    .enum([
      INVENTORY_TX_TYPES.IMPORT,
      INVENTORY_TX_TYPES.EXPORT,
      INVENTORY_TX_TYPES.ADJUSTMENT,
    ])
    .optional(),
});

export type AdjustInventoryInput = z.infer<typeof AdjustInventorySchema>;
export type InventoryTxQuery = z.infer<typeof InventoryTxQuerySchema>;
