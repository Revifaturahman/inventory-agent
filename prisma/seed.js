require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const categoriesData = [
  {
    name: 'Minuman',
    products: [
      {
        name: 'Kopi',
        sku: 'PROD-KOPI',
        minimumStock: 10,
        variants: [
          { name: 'Kopi 100g', sku: 'VAR-KOPI-100G', stock: 20, minimumStock: 10 },
          { name: 'Kopi 200g', sku: 'VAR-KOPI-200G', stock: 5, minimumStock: 10 },
        ],
      },
      {
        name: 'Teh',
        sku: 'PROD-TEH',
        minimumStock: 15,
        variants: [
          { name: 'Teh 100g', sku: 'VAR-TEH-100G', stock: 30, minimumStock: 15 },
          { name: 'Teh 200g', sku: 'VAR-TEH-200G', stock: 8, minimumStock: 10 },
        ],
      },
    ],
  },
  {
    name: 'Makanan',
    products: [
      {
        name: 'Mie Instan',
        sku: 'PROD-MIE-INSTAN',
        minimumStock: 20,
        variants: [
          { name: 'Mie Goreng', sku: 'VAR-MIE-GORENG', stock: 50, minimumStock: 20 },
          { name: 'Mie Kari', sku: 'VAR-MIE-KARI', stock: 15, minimumStock: 10 },
        ],
      },
    ],
  },
  {
    name: 'Sembako',
    products: [
      {
        name: 'Gula',
        sku: 'PROD-GULA',
        minimumStock: 10,
        variants: [
          { name: 'Gula 1kg', sku: 'VAR-GULA-1KG', stock: 7, minimumStock: 10 },
        ],
      },
    ],
  },
];

async function main() {
  console.log('🌱 Starting database seeding...');

  for (const catData of categoriesData) {
    let category = await prisma.category.findFirst({
      where: { name: catData.name },
    });

    if (!category) {
      category = await prisma.category.create({
        data: { name: catData.name },
      });
      console.log(`  Created category: ${category.name}`);
    } else {
      console.log(`  Existing category: ${category.name}`);
    }

    for (const prodData of catData.products) {
      const product = await prisma.product.upsert({
        where: { sku: prodData.sku },
        update: {
          name: prodData.name,
          minimumStock: prodData.minimumStock,
          categoryId: category.id,
        },
        create: {
          name: prodData.name,
          sku: prodData.sku,
          minimumStock: prodData.minimumStock,
          categoryId: category.id,
        },
      });
      console.log(`    Upserted product: ${product.name} (${product.sku})`);

      for (const varData of prodData.variants) {
        const variant = await prisma.variant.upsert({
          where: { sku: varData.sku },
          update: {
            name: varData.name,
            stock: varData.stock,
            minimumStock: varData.minimumStock,
            productId: product.id,
          },
          create: {
            name: varData.name,
            sku: varData.sku,
            stock: varData.stock,
            minimumStock: varData.minimumStock,
            productId: product.id,
          },
        });
        const isLowStock = variant.stock < variant.minimumStock;
        console.log(
          `      Upserted variant: ${variant.name} (${variant.sku}) - Stock: ${variant.stock}/${variant.minimumStock}${isLowStock ? ' [LOW STOCK]' : ''}`
        );
      }
    }
  }

  console.log('✅ Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
