const prisma = require('./prisma');

class VariantRepository {
  async findAll() {
    return prisma.variant.findMany({
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  async findById(id) {
    return prisma.variant.findUnique({
      where: { id: Number(id) },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
    });
  }

  async findBySku(sku) {
    return prisma.variant.findUnique({
      where: { sku },
      include: {
        product: true,
      },
    });
  }

  async create(data) {
    return prisma.variant.create({
      data: {
        productId: Number(data.productId),
        name: data.name,
        sku: data.sku,
        stock: data.stock !== undefined ? Number(data.stock) : 0,
        minimumStock: data.minimumStock !== undefined ? Number(data.minimumStock) : 0,
      },
      include: {
        product: true,
      },
    });
  }

  async update(id, data) {
    const updateData = {};
    if (data.productId !== undefined) updateData.productId = Number(data.productId);
    if (data.name !== undefined) updateData.name = data.name;
    if (data.sku !== undefined) updateData.sku = data.sku;
    if (data.stock !== undefined) updateData.stock = Number(data.stock);
    if (data.minimumStock !== undefined) updateData.minimumStock = Number(data.minimumStock);

    return prisma.variant.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        product: true,
      },
    });
  }

  async updateStock(id, stock, tx = prisma) {
    return tx.variant.update({
      where: { id: Number(id) },
      data: {
        stock: Number(stock),
      },
    });
  }

  async delete(id) {
    return prisma.variant.delete({
      where: { id: Number(id) },
    });
  }

  async findLowStock() {
    // In PostgreSQL, query variants where stock < minimumStock
    const variants = await prisma.variant.findMany({
      include: {
        product: true,
      },
      orderBy: { id: 'asc' },
    });
    return variants.filter((v) => v.stock < v.minimumStock);
  }

  async countStockOpnameItems(id) {
    return prisma.stockOpnameItem.count({
      where: { variantId: Number(id) },
    });
  }

  async countPurchaseItems(id) {
    return prisma.purchaseItem.count({
      where: { variantId: Number(id) },
    });
  }
}

module.exports = new VariantRepository();
