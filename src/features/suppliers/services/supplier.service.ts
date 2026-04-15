// features/suppliers/services/supplier.service.ts
import { prisma } from "@/src/lib/prisma";
import { Errors } from "@/src/lib/api-response";
import { buildPaginationMeta } from "@/src/shared/schemas/common.schema";
import type {
  CreateSupplierInput,
  UpdateSupplierInput,
  SupplierQuery,
} from "@/src/shared/schemas/supplier.schema";

export async function getSuppliers(query: SupplierQuery) {
  const { page, pageSize, search } = query;
  const skip = (page - 1) * pageSize;

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.supplier.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.supplier.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, pageSize) };
}

export async function getSupplierById(id: string) {
  const supplier = await prisma.supplier.findUnique({ where: { id } });
  if (!supplier) throw Errors.notFound("SUPPLIER");
  return supplier;
}

export async function getSupplierDebtBalance(id: string) {
  await getSupplierById(id);
  const result = await prisma.debtTransaction.aggregate({
    where: { entityType: "SUPPLIER", entityId: id },
    _sum: { amount: true },
  });
  return Number(result._sum.amount ?? 0);
}

export async function createSupplier(input: CreateSupplierInput) {
  return prisma.supplier.create({
    data: { name: input.name, phone: input.phone ?? null },
  });
}

export async function updateSupplier(id: string, input: UpdateSupplierInput) {
  await getSupplierById(id);
  return prisma.supplier.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.phone !== undefined && { phone: input.phone }),
    },
  });
}
