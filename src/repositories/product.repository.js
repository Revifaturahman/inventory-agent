const prisma = require('./prisma');

class ProductRepository {
  async findAll() {
    return prisma.product.findMany({
      include: {
        category: true,
        variants: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async findById(id) {
    return prisma.product.findUnique({
      where: { id: Number(id) },
      include: {
        category: true,
        variants: true,
      },
    });
  }

  async findBySku(sku) {
    return prisma.product.findUnique({
      where: { sku },
      include: {
        category: true,
        variants: true,
      },
    });
  }

  async create(data) {
    return prisma.product.create({
      data: {
        categoryId: Number(data.categoryId),
        name: data.name,
        sku: data.sku,
        minimumStock: data.minimumStock !== undefined ? Number(data.minimumStock) : 0,
      },
      include: {
        category: true,
      },
    });
  }

  async update(id, data) {
    const updateData = {};
    if (data.categoryId !== undefined) updateData.categoryId = Number(data.categoryId);
    if (data.name !== undefined) updateData.name = data.name;
    if (data.sku !== undefined) updateData.sku = data.sku;
    if (data.minimumStock !== undefined) updateData.minimumStock = Number(data.minimumStock);

    return prisma.product.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        category: true,
        variants: true,
      },
    });
  }

  async delete(id) {
    return prisma.product.delete({
      where: { id: Number(id) },
    });
  }

  async countVariants(id) {
    return prisma.variant.count({
      where: { productId: Number(id) },
    });
  }
}

module.exports = new ProductRepository();
