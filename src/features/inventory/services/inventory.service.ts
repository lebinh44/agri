// features/inventory/services/inventory.service.ts
import { prisma } from "@/src/lib/prisma";
import { Errors } from "@/src/lib/api-response";
import { buildPaginationMeta } from "@/src/shared/schemas/common.schema";
import { REFERENCE_TYPES } from "@/src/shared/constants/enums";
import type {
  AdjustInventoryInput,
  InventoryTxQuery,
} from "@/src/shared/schemas/inventory.schema";

export async function getInventoryList() {
  return prisma.inventory.findMany({
    include: {
      product: {
        select: {
          id: true,
          name: true,
          unit: true,
          minStock: true,
          category: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { product: { name: "asc" } },
  });
}

export async function getInventoryByProductId(productId: string) {
  const inv = await prisma.inventory.findUnique({
    where: { productId },
    include: {
      product: {
        select: { id: true, name: true, unit: true, minStock: true },
      },
    },
  });
  if (!inv) throw Errors.notFound("INVENTORY");
  return inv;
}

export async function adjustInventory(input: AdjustInventoryInput) {
  const { productId, quantity, note } = input;

  const inv = await prisma.inventory.findUnique({ where: { productId } });
  if (!inv) throw Errors.notFound("INVENTORY");

  const newQty = inv.quantity + quantity;
  if (newQty < 0) {
    throw new (await import("@/src/lib/api-response")).ApiException(
      "INSUFFICIENT_STOCK",
      "Adjustment would result in negative stock",
      400
    );
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.inventory.update({
      where: { productId },
      data: { quantity: { increment: quantity } },
    });

    await tx.inventoryTransaction.create({
      data: {
        productId,
        type: "ADJUSTMENT",
        quantity,
        referenceType: REFERENCE_TYPES.MANUAL,
        note,
      } as Parameters<typeof tx.inventoryTransaction.create>[0]["data"],
    });

    return updated;
  });
}

export async function getInventoryTransactions(query: InventoryTxQuery) {
  const { page, pageSize, productId, type, from, to } = query;
  const skip = (page - 1) * pageSize;

  const where = {
    ...(productId && { productId }),
    ...(type && { type }),
    ...((from || to) && {
      createdAt: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.inventoryTransaction.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        product: { select: { id: true, name: true, unit: true } },
      },
    }),
    prisma.inventoryTransaction.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, pageSize) };
}
