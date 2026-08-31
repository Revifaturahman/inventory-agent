const prisma = require('./prisma');

class CategoryRepository {
  async findAll() {
    return prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  async findById(id) {
    return prisma.category.findUnique({
      where: { id: Number(id) },
      include: {
        products: {
          include: {
            variants: true,
          },
        },
      },
    });
  }

  async findByName(name) {
    return prisma.category.findFirst({
      where: { name },
    });
  }

  async create(data) {
    return prisma.category.create({
      data: {
        name: data.name,
      },
    });
  }

  async update(id, data) {
    return prisma.category.update({
      where: { id: Number(id) },
      data: {
        name: data.name,
      },
    });
  }

  async delete(id) {
    return prisma.category.delete({
      where: { id: Number(id) },
    });
  }

  async countProducts(id) {
    return prisma.product.count({
      where: { categoryId: Number(id) },
    });
  }
}

module.exports = new CategoryRepository();
