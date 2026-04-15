// features/payments/services/payment.service.ts
import { prisma } from "@/src/lib/prisma";
import { buildPaginationMeta } from "@/src/shared/schemas/common.schema";
import type {
  CreatePaymentInput,
  PaymentQuery,
} from "@/src/shared/schemas/payment.schema";

export async function getPayments(query: PaymentQuery) {
  const { page, pageSize, type, method, from, to } = query;
  const skip = (page - 1) * pageSize;

  const where = {
    ...(type && { type }),
    ...(method && { method }),
    ...((from || to) && {
      createdAt: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, pageSize) };
}

export async function getCashflowSummary(from?: string, to?: string) {
  const dateFilter =
    from || to
      ? {
          createdAt: {
            ...(from && { gte: new Date(from) }),
            ...(to && { lte: new Date(to) }),
          },
        }
      : {};

  const [income, expense] = await Promise.all([
    prisma.payment.aggregate({
      where: { type: "INCOME", ...dateFilter },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { type: "EXPENSE", ...dateFilter },
      _sum: { amount: true },
    }),
  ]);

  const totalIncome = Number(income._sum.amount ?? 0);
  const totalExpense = Number(expense._sum.amount ?? 0);

  return {
    totalIncome,
    totalExpense,
    netCashflow: totalIncome - totalExpense,
  };
}

export async function createPayment(input: CreatePaymentInput) {
  return prisma.payment.create({
    data: {
      type: input.type,
      amount: input.amount,
      method: input.method,
      referenceType: input.referenceType ?? null,
      referenceId: input.referenceId ?? null,
      note: input.note ?? null,
    },
  });
}
