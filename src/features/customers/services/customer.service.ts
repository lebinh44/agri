// features/customers/services/customer.service.ts
import { prisma } from "@/src/lib/prisma";
import { Errors } from "@/src/lib/api-response";
import { buildPaginationMeta } from "@/src/shared/schemas/common.schema";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerQuery,
} from "@/src/shared/schemas/customer.schema";

export async function getCustomers(query: CustomerQuery) {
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
    prisma.customer.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, pageSize) };
}

export async function getCustomerById(id: string) {
  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) throw Errors.notFound("CUSTOMER");
  return customer;
}

export async function getCustomerDebtBalance(id: string) {
  await getCustomerById(id);
  const result = await prisma.debtTransaction.aggregate({
    where: { entityType: "CUSTOMER", entityId: id },
    _sum: { amount: true },
  });
  return Number(result._sum.amount ?? 0);
}

export async function createCustomer(input: CreateCustomerInput) {
  return prisma.customer.create({
    data: {
      name: input.name,
      phone: input.phone ?? null,
      address: input.address ?? null,
    },
  });
}

export async function updateCustomer(id: string, input: UpdateCustomerInput) {
  await getCustomerById(id);
  return prisma.customer.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.phone !== undefined && { phone: input.phone }),
      ...(input.address !== undefined && { address: input.address }),
    },
  });
}
