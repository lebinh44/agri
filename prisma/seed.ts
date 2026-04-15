// prisma/seed.ts
import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Admin user
  const hashedPassword = await bcrypt.hash("admin123", 12);
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  // Categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { id: "cat-phan-bon" },
      update: {},
      create: { id: "cat-phan-bon", name: "Phân bón" },
    }),
    prisma.category.upsert({
      where: { id: "cat-thuoc-bvtv" },
      update: {},
      create: { id: "cat-thuoc-bvtv", name: "Thuốc bảo vệ thực vật" },
    }),
    prisma.category.upsert({
      where: { id: "cat-hat-giong" },
      update: {},
      create: { id: "cat-hat-giong", name: "Hạt giống" },
    }),
  ]);

  // Sample products
  const products = await Promise.all([
    prisma.product.upsert({
      where: { id: "prod-ure" },
      update: {},
      create: {
        id: "prod-ure",
        name: "Phân Urê 46%",
        categoryId: categories[0].id,
        unit: "kg",
        retailPrice: 15000,
        wholesalePrice: 13500,
        importPrice: 12000,
        minStock: 100,
      },
    }),
    prisma.product.upsert({
      where: { id: "prod-npk" },
      update: {},
      create: {
        id: "prod-npk",
        name: "Phân NPK 16-16-8",
        categoryId: categories[0].id,
        unit: "bao 50kg",
        retailPrice: 680000,
        wholesalePrice: 650000,
        importPrice: 590000,
        minStock: 20,
      },
    }),
  ]);

  // Init inventory
  await Promise.all(
    products.map((p) =>
      prisma.inventory.upsert({
        where: { productId: p.id },
        update: {},
        create: { productId: p.id, quantity: 0 },
      })
    )
  );

  // Sample supplier
  await prisma.supplier.upsert({
    where: { id: "sup-001" },
    update: {},
    create: {
      id: "sup-001",
      name: "Công ty Phân bón Miền Nam",
      phone: "0909123456",
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
