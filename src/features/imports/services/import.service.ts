// features/imports/services/import.service.ts
import { prisma } from "@/src/lib/prisma";
import { ApiException, Errors } from "@/src/lib/api-response";
import { buildPaginationMeta } from "@/src/shared/schemas/common.schema";
import { REFERENCE_TYPES } from "@/src/shared/constants/enums";
import type {
  CreateImportInput,
  ImportQuery,
} from "@/src/shared/schemas/import.schema";

export async function getImports(query: ImportQuery) {
  const { page, pageSize, supplierId, status, from, to } = query;
  const skip = (page - 1) * pageSize;

  const where = {
    ...(supplierId && { supplierId }),
    ...(status && { status }),
    ...((from || to) && {
      createdAt: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.import.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        supplier: { select: { id: true, name: true } },
        items: {
          include: {
            product: { select: { id: true, name: true, unit: true } },
          },
        },
      },
    }),
    prisma.import.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, pageSize) };
}

export async function getImportById(id: string) {
  const imp = await prisma.import.findUnique({
    where: { id },
    include: {
      supplier: true,
      items: {
        include: { product: { select: { id: true, name: true, unit: true } } },
      },
    },
  });
  if (!imp) throw Errors.notFound("IMPORT");
  return imp;
}

export async function createImport(input: CreateImportInput) {
  const { supplierId, items } = input;

  // Verify supplier exists
  const supplier = await prisma.supplier.findUnique({
    where: { id: supplierId },
  });
  if (!supplier) throw Errors.notFound("SUPPLIER");

  // Verify all products exist
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true },
  });
  if (products.length !== productIds.length) {
    throw new ApiException(
      "PRODUCT_NOT_FOUND",
      "One or more products not found",
      404
    );
  }

  const totalAmount = items.reduce(
    (sum, i) => sum + i.importPrice * i.quantity,
    0
  );

  return prisma.import.create({
    data: {
      supplierId,
      totalAmount,
      status: "PENDING",
      items: {
        create: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          importPrice: i.importPrice,
        })),
      },
    },
    include: { items: true },
  });
}

export async function completeImport(id: string) {
  const imp = await getImportById(id);

  if (imp.status !== "PENDING") {
    throw new ApiException(
      "IMPORT_NOT_PENDING",
      "Only pending imports can be completed",
      409
    );
  }

  return prisma.$transaction(async (tx) => {
    // Increment inventory & log
    await Promise.all(
      imp.items.map((item) =>
        tx.inventory.upsert({
          where: { productId: item.productId },
          update: { quantity: { increment: item.quantity } },
          create: { productId: item.productId, quantity: item.quantity },
        })
      )
    );

    await tx.inventoryTransaction.createMany({
      data: imp.items.map((item) => ({
        productId: item.productId,
        type: "IMPORT",
        quantity: item.quantity,
        referenceType: REFERENCE_TYPES.IMPORT,
        referenceId: id,
      })),
    });

    // Record expense payment
    await tx.payment.create({
      data: {
        type: "EXPENSE",
        amount: Number(imp.totalAmount),
        method: "CASH",
        referenceType: REFERENCE_TYPES.IMPORT,
        referenceId: id,
      },
    });

    // Record supplier debt (negative = we paid)
    await tx.debtTransaction.create({
      data: {
        entityType: "SUPPLIER",
        entityId: imp.supplierId,
        amount: Number(imp.totalAmount),
        referenceType: REFERENCE_TYPES.IMPORT,
        referenceId: id,
      },
    });

    return tx.import.update({ where: { id }, data: { status: "COMPLETED" } });
  });
}

export async function cancelImport(id: string) {
  const imp = await getImportById(id);

  if (imp.status !== "PENDING") {
    throw new ApiException(
      "IMPORT_NOT_PENDING",
      "Only pending imports can be cancelled",
      409
    );
  }

  return prisma.import.update({ where: { id }, data: { status: "CANCELLED" } });
}
