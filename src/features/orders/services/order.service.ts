// features/orders/services/order.service.ts
import { prisma } from "@/src/lib/prisma";
import { ApiException, Errors } from "@/src/lib/api-response";
import { buildPaginationMeta } from "@/src/shared/schemas/common.schema";
import { PAYMENT_METHODS, REFERENCE_TYPES } from "@/src/shared/constants/enums";
import type {
  CreateOrderInput,
  OrderQuery,
} from "@/src/shared/schemas/order.schema";

export async function getOrders(query: OrderQuery) {
  const { page, pageSize, customerId, status, paymentMethod, from, to } = query;
  const skip = (page - 1) * pageSize;

  const where = {
    ...(customerId && { customerId }),
    ...(status && { status }),
    ...(paymentMethod && { paymentMethod }),
    ...((from || to) && {
      createdAt: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        items: {
          include: {
            product: { select: { id: true, name: true, unit: true } },
          },
        },
        invoice: true,
      },
    }),
    prisma.order.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, pageSize) };
}

export async function getOrderById(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: true,
      items: {
        include: { product: { select: { id: true, name: true, unit: true } } },
      },
      invoice: true,
    },
  });
  if (!order) throw Errors.notFound("ORDER");
  return order;
}

export async function createOrder(input: CreateOrderInput) {
  const { customerId, paymentMethod, items, paidAmount } = input;

  // Validate all products and check stock
  const productIds = items.map((i) => i.productId);
  const inventories = await prisma.inventory.findMany({
    where: { productId: { in: productIds } },
    include: { product: { select: { id: true, name: true } } },
  });

  const inventoryMap = new Map(inventories.map((inv) => [inv.productId, inv]));

  for (const item of items) {
    const inv = inventoryMap.get(item.productId);
    if (!inv)
      throw new ApiException(
        "PRODUCT_NOT_FOUND",
        `Product ${item.productId} not found`,
        404
      );
    if (inv.quantity < item.quantity) {
      throw new ApiException(
        "INSUFFICIENT_STOCK",
        `Insufficient stock for ${inv.product.name}`,
        400
      );
    }
  }

  const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const resolvedPaidAmount =
    paymentMethod === PAYMENT_METHODS.DEBT ? 0 : paidAmount ?? totalAmount;
  const changeAmount = Math.max(0, resolvedPaidAmount - totalAmount);
  const debtAmount = totalAmount - resolvedPaidAmount;

  return prisma.$transaction(async (tx) => {
    // Create order
    const order = await tx.order.create({
      data: {
        customerId: customerId ?? null,
        totalAmount,
        paymentMethod,
        status: "COMPLETED",
        items: {
          create: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            price: i.price,
          })),
        },
      },
      include: { items: true },
    });

    // Create invoice
    await tx.invoice.create({
      data: {
        orderId: order.id,
        totalAmount,
        paidAmount: resolvedPaidAmount,
        changeAmount,
      },
    });

    // Decrement inventory & log transactions
    await Promise.all(
      items.map((item) =>
        tx.inventory.update({
          where: { productId: item.productId },
          data: { quantity: { decrement: item.quantity } },
        })
      )
    );

    await tx.inventoryTransaction.createMany({
      data: items.map((item) => ({
        productId: item.productId,
        type: "EXPORT",
        quantity: item.quantity,
        referenceType: REFERENCE_TYPES.ORDER,
        referenceId: order.id,
      })),
    });

    // Record debt if payment is debt or partial
    if (debtAmount > 0 && customerId) {
      await tx.debtTransaction.create({
        data: {
          entityType: "CUSTOMER",
          entityId: customerId,
          amount: debtAmount,
          referenceType: REFERENCE_TYPES.ORDER,
          referenceId: order.id,
        },
      });
    }

    // Record payment cashflow
    if (resolvedPaidAmount > 0) {
      await tx.payment.create({
        data: {
          type: "INCOME",
          amount: resolvedPaidAmount,
          method:
            paymentMethod === PAYMENT_METHODS.TRANSFER ? "TRANSFER" : "CASH",
          referenceType: REFERENCE_TYPES.ORDER,
          referenceId: order.id,
        },
      });
    }

    return order;
  });
}

export async function cancelOrder(id: string) {
  const order = await getOrderById(id);

  if (order.status === "CANCELLED") {
    throw new ApiException(
      "ORDER_ALREADY_CANCELLED",
      "Order is already cancelled",
      409
    );
  }

  return prisma.$transaction(async (tx) => {
    // Restore inventory
    await Promise.all(
      order.items.map((item) =>
        tx.inventory.update({
          where: { productId: item.productId },
          data: { quantity: { increment: item.quantity } },
        })
      )
    );

    // Log inventory restoration
    await tx.inventoryTransaction.createMany({
      data: order.items.map((item) => ({
        productId: item.productId,
        type: "ADJUSTMENT",
        quantity: item.quantity,
        referenceType: REFERENCE_TYPES.ORDER,
        referenceId: id,
      })),
    });

    // Reverse debt if any
    const debtTx = await tx.debtTransaction.findFirst({
      where: { referenceType: REFERENCE_TYPES.ORDER, referenceId: id },
    });
    if (debtTx) {
      await tx.debtTransaction.create({
        data: {
          entityType: debtTx.entityType,
          entityId: debtTx.entityId,
          amount: -Number(debtTx.amount),
          referenceType: REFERENCE_TYPES.ORDER,
          referenceId: id,
          note: "Order cancelled",
        },
      });
    }

    return tx.order.update({ where: { id }, data: { status: "CANCELLED" } });
  });
}
