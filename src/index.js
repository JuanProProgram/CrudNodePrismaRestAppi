// ============================================================
// src/index.js — Consultas de validación del modelo de datos
// ============================================================

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("=".repeat(60));
  console.log("  TP Prisma MySQL — Consultas de validación");
  console.log("=".repeat(60));

  // ─── Consulta 1: Listar todos los productos con su categoría ──
  console.log("\n📦 PRODUCTOS CON SU CATEGORÍA:");
  console.log("-".repeat(40));
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { name: "asc" },
  });
  products.forEach((p) => {
    console.log(`  • ${p.name} | $${p.price} | Categoría: ${p.category.name}`);
  });

  // ─── Consulta 2: Listar usuarios con sus órdenes ──────────────
  console.log("\n👤 USUARIOS CON SUS ÓRDENES:");
  console.log("-".repeat(40));
  const users = await prisma.user.findMany({
    include: {
      orders: {
        select: { id: true, status: true, total: true },
      },
    },
  });
  users.forEach((u) => {
    console.log(`  • ${u.name} (${u.email})`);
    u.orders.forEach((o) =>
      console.log(`      └─ Orden #${o.id} | ${o.status} | $${o.total}`)
    );
  });

  // ─── Consulta 3 (OBLIGATORIA): Orden + usuario + productos + categoría ──
  console.log("\n🛒 DETALLE COMPLETO DE ORDEN #1:");
  console.log("-".repeat(40));
  const order = await prisma.order.findFirst({
    include: {
      user: true,                       // usuario que realizó la orden
      items: {
        include: {
          product: {
            include: {
              category: true,           // categoría de cada producto
            },
          },
        },
      },
    },
  });

  if (order) {
    console.log(`  Orden ID   : #${order.id}`);
    console.log(`  Estado     : ${order.status}`);
    console.log(`  Total      : $${order.total}`);
    console.log(`  Fecha      : ${order.createdAt.toLocaleDateString("es-AR")}`);
    console.log(`  Usuario    : ${order.user.name} (${order.user.email})`);
    console.log(`  Productos  :`);
    order.items.forEach((item) => {
      console.log(
        `    └─ ${item.product.name} | x${item.quantity} | $${item.unitPrice} c/u | Categoría: ${item.product.category.name}`
      );
    });
  } else {
    console.log("  No hay órdenes. Ejecutá 'npm run seed' primero.");
  }

  // ─── Consulta 4: Estadísticas de órdenes por usuario ─────────
  console.log("\n📊 RESUMEN DE ÓRDENES POR USUARIO:");
  console.log("-".repeat(40));
  const summary = await prisma.user.findMany({
    include: {
      _count: { select: { orders: true } },
      orders: {
        select: { total: true },
      },
    },
  });
  summary.forEach((u) => {
    const totalGastado = u.orders.reduce((acc, o) => acc + parseFloat(o.total), 0);
    console.log(
      `  • ${u.name} | Órdenes: ${u._count.orders} | Total gastado: $${totalGastado.toFixed(2)}`
    );
  });

  console.log("\n" + "=".repeat(60));
  console.log("  ✅ Consultas ejecutadas correctamente");
  console.log("=".repeat(60) + "\n");
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
