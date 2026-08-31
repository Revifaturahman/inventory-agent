const prisma = require('./prisma');

class PurchaseRepository {
  async findAll() {
    return prisma.purchase.findMany({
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
    return prisma.purchase.findUnique({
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

  async findByPurchaseNumber(purchaseNumber) {
    return prisma.purchase.findUnique({
      where: { purchaseNumber },
    });
  }

  async create(data) {
    const itemsCreate = (data.items || []).map((item) => ({
      variantId: Number(item.variantId),
      quantity: Number(item.quantity),
    }));

    return prisma.purchase.create({
      data: {
        purchaseNumber: data.purchaseNumber,
        status: data.status || 'DRAFT',
        notes: data.notes || null,
        items: {
          create: itemsCreate,
        },
      },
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
    });
  }

  async update(id, data) {
    const updateData = {};
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.status !== undefined) updateData.status = data.status;

    // If items are provided, replace them in a transaction or nested write
    if (data.items && Array.isArray(data.items)) {
      return prisma.$transaction(async (tx) => {
        // delete existing items
        await tx.purchaseItem.deleteMany({
          where: { purchaseId: Number(id) },
        });

        // create new items
        const itemsCreate = data.items.map((item) => ({
          variantId: Number(item.variantId),
          quantity: Number(item.quantity),
        }));

        return tx.purchase.update({
          where: { id: Number(id) },
          data: {
            ...updateData,
            items: {
              create: itemsCreate,
            },
          },
          include: {
            items: {
              include: {
                variant: true,
              },
            },
          },
        });
      });
    }

    return prisma.purchase.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        items: {
          include: {
            variant: true,
          },
        },
      },
    });
  }

  async delete(id) {
    return prisma.purchase.delete({
      where: { id: Number(id) },
    });
  }
}

module.exports = new PurchaseRepository();
