const stockOpnameRepository = require('../repositories/stockOpname.repository');
const variantRepository = require('../repositories/variant.repository');
const prisma = require('../repositories/prisma');
const { AppError } = require('../middleware/errorHandler');

class StockOpnameService {
  /**
   * Helper to generate unique opname number
   */
  generateOpnameNumber() {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `OPN-${dateStr}-${randomSuffix}`;
  }

  async getAllStockOpnames() {
    return stockOpnameRepository.findAll();
  }

  async getStockOpnameById(id) {
    if (!id || isNaN(Number(id))) {
      throw new AppError('Invalid stock opname ID', 400);
    }
    const opname = await stockOpnameRepository.findById(id);
    if (!opname) {
      throw new AppError('Stock Opname not found', 404);
    }
    return opname;
  }

  async createStockOpname(data = {}) {
    let opnameNumber = data.opnameNumber;
    if (!opnameNumber || typeof opnameNumber !== 'string' || !opnameNumber.trim()) {
      opnameNumber = this.generateOpnameNumber();
    } else {
      opnameNumber = opnameNumber.trim();
      const existing = await stockOpnameRepository.findByOpnameNumber(opnameNumber);
      if (existing) {
        throw new AppError(`Stock Opname with number '${opnameNumber}' already exists`, 409);
      }
    }

    return stockOpnameRepository.create({
      opnameNumber,
      status: 'DRAFT',
      notes: data.notes ? data.notes.trim() : null,
    });
  }

  async addItem(stockOpnameId, data) {
    const opname = await this.getStockOpnameById(stockOpnameId);

    if (opname.status === 'COMPLETED') {
      throw new AppError('Cannot add items to a COMPLETED Stock Opname', 400);
    }

    if (!data.variantId || isNaN(Number(data.variantId))) {
      throw new AppError('Valid variantId is required', 400);
    }

    const variant = await variantRepository.findById(data.variantId);
    if (!variant) {
      throw new AppError(`Variant with ID ${data.variantId} not found`, 404);
    }

    const systemStock = variant.stock;
    let actualStock = systemStock;
    let difference = 0;

    if (data.actualStock !== undefined && data.actualStock !== null) {
      const parsedActual = Number(data.actualStock);
      if (isNaN(parsedActual) || parsedActual < 0) {
        throw new AppError('actualStock must be a non-negative integer', 400);
      }
      actualStock = parsedActual;
      difference = actualStock - systemStock;
    }

    return stockOpnameRepository.addItem(stockOpnameId, {
      variantId: variant.id,
      systemStock,
      actualStock,
      difference,
    });
  }

  async updateItem(stockOpnameId, itemId, data) {
    const opname = await this.getStockOpnameById(stockOpnameId);

    if (opname.status === 'COMPLETED') {
      throw new AppError('Cannot update items of a COMPLETED Stock Opname', 400);
    }

    if (!itemId || isNaN(Number(itemId))) {
      throw new AppError('Invalid item ID', 400);
    }

    const item = await stockOpnameRepository.findItemById(itemId);
    if (!item || item.stockOpnameId !== Number(stockOpnameId)) {
      throw new AppError(`Stock Opname Item with ID ${itemId} not found in this opname`, 404);
    }

    if (data.actualStock === undefined || data.actualStock === null) {
      throw new AppError('actualStock is required', 400);
    }

    const actualStock = Number(data.actualStock);
    if (isNaN(actualStock) || actualStock < 0) {
      throw new AppError('actualStock must be a non-negative integer', 400);
    }

    const difference = actualStock - item.systemStock;

    return stockOpnameRepository.updateItem(itemId, {
      actualStock,
      difference,
    });
  }

  async completeStockOpname(id) {
    const opname = await this.getStockOpnameById(id);

    if (opname.status === 'COMPLETED') {
      throw new AppError('Stock Opname is already COMPLETED', 400);
    }

    if (!opname.items || opname.items.length === 0) {
      throw new AppError('Cannot complete Stock Opname without items', 400);
    }

    for (const item of opname.items) {
      if (item.actualStock === null || item.actualStock === undefined || item.actualStock < 0) {
        throw new AppError(`Item ID ${item.id} has invalid actualStock`, 400);
      }
    }

    // Execute completion in transaction
    return prisma.$transaction(async (tx) => {
      for (const item of opname.items) {
        const difference = item.actualStock - item.systemStock;

        // 1. Update Variant Stock to actualStock
        await tx.variant.update({
          where: { id: item.variantId },
          data: { stock: item.actualStock },
        });

        // 2. Ensure item difference is accurate
        await tx.stockOpnameItem.update({
          where: { id: item.id },
          data: { difference },
        });
      }

      // 3. Update status to COMPLETED
      return tx.stockOpname.update({
        where: { id: Number(id) },
        data: { status: 'COMPLETED' },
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
}

module.exports = new StockOpnameService();
