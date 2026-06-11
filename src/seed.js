// ============================================================
// src/seed.js — Carga de datos iniciales (seed)
// ============================================================

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...\n");

  // ─── 1. Limpiar tablas en orden correcto (por FKs) ────────
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.user.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  console.log("🗑️  Tablas limpiadas");

  // ─── 2. Crear categorías ──────────────────────────────────
  const electronics = await prisma.category.create({
    data: { name: "Electrónica" },
  });
  const clothing = await prisma.category.create({
    data: { name: "Ropa" },
  });
  console.log("📂 Categorías creadas:", electronics.name, "/", clothing.name);

  // ─── 3. Crear productos ───────────────────────────────────
  const laptop = await prisma.product.create({
    data: {
      name: "Laptop Lenovo IdeaPad",
      description: "Laptop 15.6\" Intel Core i5, 8GB RAM, 512GB SSD",
      price: 850.0,
      stock: 10,
      categoryId: electronics.id,
    },
  });

  const headphones = await prisma.product.create({
    data: {
      name: "Auriculares Sony WH-1000XM5",
      description: "Auriculares inalámbricos con cancelación de ruido",
      price: 299.99,
      stock: 25,
      categoryId: electronics.id,
    },
  });

  const tshirt = await prisma.product.create({
    data: {
      name: "Remera básica algodón",
      description: "Remera 100% algodón, talle M",
      price: 15.5,
      stock: 100,
      categoryId: clothing.id,
    },
  });

  console.log(
    "📦 Productos creados:",
    laptop.name,
    "/",
    headphones.name,
    "/",
    tshirt.name
  );

  // ─── 4. Crear un usuario ──────────────────────────────────
  const user = await prisma.user.create({
    data: {
      name: "Juan Pérez",
      email: "juan.perez@email.com",
    },
  });
  console.log("👤 Usuario creado:", user.name);

  // ─── 5. Crear una orden para ese usuario ──────────────────
  //    Incluye: 1x laptop + 2x auriculares
  const unitPriceLaptop = laptop.price;
  const unitPriceHeadphones = headphones.price;
  const total =
    parseFloat(unitPriceLaptop) * 1 + parseFloat(unitPriceHeadphones) * 2;

  const order = await prisma.order.create({
    data: {
      userId: user.id,
      status: "CONFIRMED",
      total: total,
      items: {
        create: [
          {
            productId: laptop.id,
            quantity: 1,
            unitPrice: unitPriceLaptop,
          },
          {
            productId: headphones.id,
            quantity: 2,
            unitPrice: unitPriceHeadphones,
          },
        ],
      },
    },
  });
  console.log(`🛒 Orden #${order.id} creada (total: $${order.total})`);

  console.log("\n✅ Seed completado con éxito.");
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
