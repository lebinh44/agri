// features/categories/services/category.service.ts
import { prisma } from "@/src/lib/prisma";
import { Errors } from "@/src/lib/api-response";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/src/shared/schemas/category.schema";

export async function getCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
}

export async function getCategoryById(id: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw Errors.notFound("CATEGORY");
  return category;
}

export async function createCategory(input: CreateCategoryInput) {
  return prisma.category.create({ data: { name: input.name } });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  await getCategoryById(id);
  return prisma.category.update({ where: { id }, data: input });
}

export async function deleteCategory(id: string) {
  await getCategoryById(id);
  const hasProducts = await prisma.product.findFirst({
    where: { categoryId: id },
  });
  if (hasProducts) {
    throw new (await import("@/src/lib/api-response")).ApiException(
      "CATEGORY_IN_USE",
      "Cannot delete category with products",
      409
    );
  }
  return prisma.category.delete({ where: { id } });
}
