// features/dashboard/services/dashboard.service.ts
import { prisma } from "@/src/lib/prisma";

export async function getDashboardStats() {
  const today = new Date();
  const startOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    todayOrders,
    monthOrders,
    totalProducts,
    lowStockProducts,
    totalCustomers,
    pendingImports,
    todayCashflow,
    monthCashflow,
  ] = await Promise.all([
    // Today's order count + revenue
    prisma.order.aggregate({
      where: { status: "COMPLETED", createdAt: { gte: startOfDay } },
      _count: true,
      _sum: { totalAmount: true },
    }),
    // Month order count + revenue
    prisma.order.aggregate({
      where: { status: "COMPLETED", createdAt: { gte: startOfMonth } },
      _count: true,
      _sum: { totalAmount: true },
    }),
    // Product counts
    prisma.product.count(),
    // Low stock: products where inventory qty <= minStock
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*) as count FROM products p
      JOIN inventory i ON i.product_id = p.id
      WHERE i.quantity <= p.min_stock
    `,
    prisma.customer.count(),
    prisma.import.count({ where: { status: "PENDING" } }),
    // Today cashflow
    prisma.payment.groupBy({
      by: ["type"],
      where: { createdAt: { gte: startOfDay } },
      _sum: { amount: true },
    }),
    // Month cashflow
    prisma.payment.groupBy({
      by: ["type"],
      where: { createdAt: { gte: startOfMonth } },
      _sum: { amount: true },
    }),
  ]);

  const parseCashflow = (
    rows: { type: string; _sum: { amount: unknown } }[]
  ) => {
    const income = rows.find((r) => r.type === "INCOME")?._sum.amount ?? 0;
    const expense = rows.find((r) => r.type === "EXPENSE")?._sum.amount ?? 0;
    return { income: Number(income), expense: Number(expense) };
  };

  return {
    today: {
      orderCount: todayOrders._count,
      revenue: Number(todayOrders._sum.totalAmount ?? 0),
      cashflow: parseCashflow(todayCashflow),
    },
    month: {
      orderCount: monthOrders._count,
      revenue: Number(monthOrders._sum.totalAmount ?? 0),
      cashflow: parseCashflow(monthCashflow),
    },
    inventory: {
      totalProducts,
      lowStockCount: Number((lowStockProducts[0] as { count: bigint }).count),
    },
    customers: { total: totalCustomers },
    pendingImports,
  };
}

export async function getRevenueByDay(days = 30) {
  const from = new Date();
  from.setDate(from.getDate() - days);

  const orders = await prisma.order.findMany({
    where: { status: "COMPLETED", createdAt: { gte: from } },
    select: { totalAmount: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  // Group by date
  const map = new Map<string, number>();
  for (const order of orders) {
    const date = order.createdAt.toISOString().split("T")[0];
    map.set(date, (map.get(date) ?? 0) + Number(order.totalAmount));
  }

  return Array.from(map.entries()).map(([date, revenue]) => ({
    date,
    revenue,
  }));
}

export async function getTopProducts(limit = 10) {
  const result = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    _count: true,
    orderBy: { _sum: { quantity: "desc" } },
    take: limit,
  });

  const productIds = result.map((r) => r.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true, unit: true },
  });

  const productMap = new Map(products.map((p) => [p.id, p]));
  return result.map((r) => ({
    product: productMap.get(r.productId),
    totalQuantity: r._sum.quantity ?? 0,
    orderCount: r._count,
  }));
}
