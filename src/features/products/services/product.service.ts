// features/products/services/product.service.ts
import { prisma } from "@/src/lib/prisma";
import { ApiException, Errors } from "@/src/lib/api-response";
import { buildPaginationMeta } from "@/src/shared/schemas/common.schema";
import type {
  CreateProductInput,
  UpdateProductInput,
  ProductQuery,
} from "@/src/shared/schemas/product.schema";

export async function getProducts(query: ProductQuery) {
  const { page, pageSize, search, categoryId, lowStock } = query;
  const skip = (page - 1) * pageSize;

  const where = {
    ...(search && {
      name: { contains: search, mode: "insensitive" as const },
    }),
    ...(categoryId && { categoryId }),
    ...(lowStock && {
      inventory: {
        quantity: { lte: prisma.product.fields.minStock },
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true } },
        inventory: { select: { quantity: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, pageSize) };
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true } },
      inventory: { select: { quantity: true } },
    },
  });

  if (!product) throw Errors.notFound("PRODUCT");
  return product;
}

export async function createProduct(input: CreateProductInput) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        name: input.name,
        categoryId: input.categoryId ?? null,
        unit: input.unit ?? null,
        retailPrice: input.retailPrice ?? null,
        wholesalePrice: input.wholesalePrice ?? null,
        importPrice: input.importPrice ?? null,
        minStock: input.minStock,
      },
    });

    await tx.inventory.create({
      data: { productId: product.id, quantity: 0 },
    });

    return product;
  });
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  await getProductById(id); // ensure exists

  return prisma.product.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.categoryId !== undefined && { categoryId: input.categoryId }),
      ...(input.unit !== undefined && { unit: input.unit }),
      ...(input.retailPrice !== undefined && {
        retailPrice: input.retailPrice,
      }),
      ...(input.wholesalePrice !== undefined && {
        wholesalePrice: input.wholesalePrice,
      }),
      ...(input.importPrice !== undefined && {
        importPrice: input.importPrice,
      }),
      ...(input.minStock !== undefined && { minStock: input.minStock }),
    },
  });
}

export async function deleteProduct(id: string) {
  await getProductById(id);

  const hasOrders = await prisma.orderItem.findFirst({
    where: { productId: id },
  });
  if (hasOrders)
    throw new ApiException(
      "PRODUCT_IN_USE",
      "Cannot delete product with orders",
      409
    );

  return prisma.$transaction([
    prisma.inventory.delete({ where: { productId: id } }),
    prisma.product.delete({ where: { id } }),
  ]);
}

export async function getLowStockProducts() {
  const products = await prisma.product.findMany({
    include: { inventory: true },
  });

  return products.filter(
    (p) => p.inventory !== null && p.inventory.quantity <= p.minStock
  );
}
