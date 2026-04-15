// features/debts/services/debt.service.ts
import { prisma } from "@/src/lib/prisma";
import { Errors } from "@/src/lib/api-response";
import { buildPaginationMeta } from "@/src/shared/schemas/common.schema";
import { REFERENCE_TYPES } from "@/src/shared/constants/enums";
import type {
  RecordDebtPaymentInput,
  DebtQuery,
} from "@/src/shared/schemas/debt.schema";

export async function getDebtTransactions(query: DebtQuery) {
  const { page, pageSize, entityType, entityId, from, to } = query;
  const skip = (page - 1) * pageSize;

  const where = {
    ...(entityType && { entityType }),
    ...(entityId && { entityId }),
    ...((from || to) && {
      createdAt: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.debtTransaction.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.debtTransaction.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, pageSize) };
}

export async function getDebtSummary(
  entityType: "CUSTOMER" | "SUPPLIER",
  entityId: string
) {
  // Verify entity exists
  if (entityType === "CUSTOMER") {
    const customer = await prisma.customer.findUnique({
      where: { id: entityId },
    });
    if (!customer) throw Errors.notFound("CUSTOMER");
  } else {
    const supplier = await prisma.supplier.findUnique({
      where: { id: entityId },
    });
    if (!supplier) throw Errors.notFound("SUPPLIER");
  }

  const result = await prisma.debtTransaction.aggregate({
    where: { entityType, entityId },
    _sum: { amount: true },
  });

  const transactions = await prisma.debtTransaction.findMany({
    where: { entityType, entityId },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return {
    balance: Number(result._sum.amount ?? 0),
    recentTransactions: transactions,
  };
}

export async function getAllDebtBalances(entityType: "CUSTOMER" | "SUPPLIER") {
  const results = await prisma.debtTransaction.groupBy({
    by: ["entityId"],
    where: { entityType },
    _sum: { amount: true },
    having: { amount: { _sum: { not: 0 } } },
  });

  if (entityType === "CUSTOMER") {
    const ids = results.map((r) => r.entityId);
    const customers = await prisma.customer.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, phone: true },
    });
    const customerMap = new Map(customers.map((c) => [c.id, c]));
    return results.map((r) => ({
      entity: customerMap.get(r.entityId),
      balance: Number(r._sum.amount ?? 0),
    }));
  } else {
    const ids = results.map((r) => r.entityId);
    const suppliers = await prisma.supplier.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, phone: true },
    });
    const supplierMap = new Map(suppliers.map((s) => [s.id, s]));
    return results.map((r) => ({
      entity: supplierMap.get(r.entityId),
      balance: Number(r._sum.amount ?? 0),
    }));
  }
}

export async function recordDebtPayment(input: RecordDebtPaymentInput) {
  const { entityType, entityId, amount, note } = input;

  // Verify entity exists and has debt
  const current = await prisma.debtTransaction.aggregate({
    where: { entityType, entityId },
    _sum: { amount: true },
  });

  const balance = Number(current._sum.amount ?? 0);
  if (balance <= 0) {
    throw new (await import("@/src/lib/api-response")).ApiException(
      "NO_DEBT",
      "Entity has no outstanding debt",
      400
    );
  }

  return prisma.$transaction(async (tx) => {
    // Record negative debt (payment reduces debt)
    const debtTx = await tx.debtTransaction.create({
      data: {
        entityType,
        entityId,
        amount: -amount,
        referenceType: REFERENCE_TYPES.PAYMENT,
        note: note ?? "Debt payment",
      },
    });

    // Record payment cashflow
    await tx.payment.create({
      data: {
        type: entityType === "CUSTOMER" ? "INCOME" : "EXPENSE",
        amount,
        method: "CASH",
        referenceType: REFERENCE_TYPES.PAYMENT,
        referenceId: debtTx.id,
        note,
      },
    });

    return debtTx;
  });
}
