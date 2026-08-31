const purchaseRepository = require('../repositories/purchase.repository');
const variantRepository = require('../repositories/variant.repository');
const { AppError } = require('../middleware/errorHandler');

class PurchaseService {
  /**
   * Helper to generate unique purchase order number
   */
  generatePurchaseNumber() {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `PO-${dateStr}-${randomSuffix}`;
  }

  async getPurchases() {
    return purchaseRepository.findAll();
  }

  async getPurchaseById(id) {
    if (!id || isNaN(Number(id))) {
      throw new AppError('Invalid purchase ID', 400);
    }
    const purchase = await purchaseRepository.findById(id);
    if (!purchase) {
      throw new AppError('Purchase not found', 404);
    }
    return purchase;
  }

  /**
   * Business function to create a new purchase.
   * Can be invoked directly by purchasing agent tools or HTTP controller.
   * @param {Object} data - { purchaseNumber?, notes?, items: [{ variantId, quantity }] }
   */
  async createPurchase(data = {}) {
    let purchaseNumber = data.purchaseNumber;
    if (!purchaseNumber || typeof purchaseNumber !== 'string' || !purchaseNumber.trim()) {
      purchaseNumber = this.generatePurchaseNumber();
    } else {
      purchaseNumber = purchaseNumber.trim();
      const existing = await purchaseRepository.findByPurchaseNumber(purchaseNumber);
      if (existing) {
        throw new AppError(`Purchase with number '${purchaseNumber}' already exists`, 409);
      }
    }

    const items = data.items || [];
    if (!Array.isArray(items)) {
      throw new AppError('items must be an array', 400);
    }

    const validatedItems = [];
    for (const item of items) {
      if (!item.variantId || isNaN(Number(item.variantId))) {
        throw new AppError('Each item must have a valid variantId', 400);
      }
      const variant = await variantRepository.findById(item.variantId);
      if (!variant) {
        throw new AppError(`Variant with ID ${item.variantId} not found`, 404);
      }

      const qty = Number(item.quantity);
      if (isNaN(qty) || qty <= 0) {
        throw new AppError('Quantity must be an integer greater than 0', 400);
      }

      validatedItems.push({
        variantId: variant.id,
        quantity: qty,
      });
    }

    return purchaseRepository.create({
      purchaseNumber,
      status: 'DRAFT',
      notes: data.notes ? data.notes.trim() : null,
      items: validatedItems,
    });
  }

  async updatePurchase(id, data) {
    const purchase = await this.getPurchaseById(id);

    if (purchase.status !== 'DRAFT') {
      throw new AppError(
        `Cannot edit purchase with status '${purchase.status}'. Only DRAFT purchases can be edited.`,
        400
      );
    }

    const updatePayload = {};

    if (data.notes !== undefined) {
      updatePayload.notes = data.notes ? data.notes.trim() : null;
    }

    if (data.status !== undefined) {
      const allowedStatuses = ['DRAFT', 'CONFIRMED', 'CANCELLED'];
      if (!allowedStatuses.includes(data.status)) {
        throw new AppError(`Invalid status '${data.status}'. Allowed: ${allowedStatuses.join(', ')}`, 400);
      }
      updatePayload.status = data.status;
    }

    if (data.items !== undefined) {
      if (!Array.isArray(data.items)) {
        throw new AppError('items must be an array', 400);
      }

      const validatedItems = [];
      for (const item of data.items) {
        if (!item.variantId || isNaN(Number(item.variantId))) {
          throw new AppError('Each item must have a valid variantId', 400);
        }
        const variant = await variantRepository.findById(item.variantId);
        if (!variant) {
          throw new AppError(`Variant with ID ${item.variantId} not found`, 404);
        }

        const qty = Number(item.quantity);
        if (isNaN(qty) || qty <= 0) {
          throw new AppError('Quantity must be an integer greater than 0', 400);
        }

        validatedItems.push({
          variantId: variant.id,
          quantity: qty,
        });
      }
      updatePayload.items = validatedItems;
    }

    return purchaseRepository.update(id, updatePayload);
  }

  async deletePurchase(id) {
    const purchase = await this.getPurchaseById(id);

    if (purchase.status !== 'DRAFT') {
      throw new AppError(
        `Cannot delete purchase with status '${purchase.status}'. Only DRAFT purchases can be deleted.`,
        400
      );
    }

    return purchaseRepository.delete(id);
  }
}

module.exports = new PurchaseService();
