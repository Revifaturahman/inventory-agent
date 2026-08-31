const prisma = require('./prisma');

class StockOpnameRepository {
  async findAll() {
    return prisma.stockOpname.findMany({
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true,
              },
            },
          },
        },
      },
      orderBy: { id: 'desc' },
    });
  }

  async findById(id) {
    return prisma.stockOpname.findUnique({
      where: { id: Number(id) },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true,
              },
            },
          },
          orderBy: { id: 'asc' },
        },
      },
    });
  }

  async findByOpnameNumber(opnameNumber) {
    return prisma.stockOpname.findUnique({
      where: { opnameNumber },
    });
  }

  async create(data) {
    return prisma.stockOpname.create({
      data: {
        opnameNumber: data.opnameNumber,
        status: data.status || 'DRAFT',
        notes: data.notes || null,
      },
      include: {
        items: true,
      },
    });
  }

  async findItemById(itemId) {
    return prisma.stockOpnameItem.findUnique({
      where: { id: Number(itemId) },
      include: {
        stockOpname: true,
        variant: true,
      },
    });
  }

  async addItem(stockOpnameId, data) {
    return prisma.stockOpnameItem.create({
      data: {
        stockOpnameId: Number(stockOpnameId),
        variantId: Number(data.variantId),
        systemStock: Number(data.systemStock),
        actualStock: data.actualStock !== undefined && data.actualStock !== null ? Number(data.actualStock) : Number(data.systemStock),
        difference: data.difference !== undefined ? Number(data.difference) : 0,
      },
      include: {
        variant: true,
      },
    });
  }

  async updateItem(itemId, data, tx = prisma) {
    const updateData = {};
    if (data.actualStock !== undefined) updateData.actualStock = Number(data.actualStock);
    if (data.difference !== undefined) updateData.difference = Number(data.difference);

    return tx.stockOpnameItem.update({
      where: { id: Number(itemId) },
      data: updateData,
      include: {
        variant: true,
      },
    });
  }

  async updateStatus(id, status, tx = prisma) {
    return tx.stockOpname.update({
      where: { id: Number(id) },
      data: {
        status,
      },
      include: {
        items: {
          include: {
            variant: true,
          },
        },
      },
    });
  }

  async executeTransaction(callback) {
    return prisma.$transaction(callback);
  }
}

module.exports = new StockOpnameRepository();
