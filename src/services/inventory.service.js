const variantRepository = require('../repositories/variant.repository');
const { AppError } = require('../middleware/errorHandler');

class InventoryService {
  /**
   * Get current stock of a variant
   * @param {number|string} variantId
   */
  async getVariantStock(variantId) {
    if (!variantId || isNaN(Number(variantId))) {
      throw new AppError('Invalid variant ID', 400);
    }
    const variant = await variantRepository.findById(variantId);
    if (!variant) {
      throw new AppError(`Variant with ID ${variantId} not found`, 404);
    }
    return {
      variantId: variant.id,
      productName: variant.product ? variant.product.name : null,
      variantName: variant.name,
      sku: variant.sku,
      stock: variant.stock,
      minimumStock: variant.minimumStock,
    };
  }

  /**
   * Get all variants where stock is below minimumStock
   * Returns clean structure: variantId, productName, variantName, stock, minimumStock, shortage
   */
  async getLowStockVariants() {
    const lowStockItems = await variantRepository.findLowStock();

    return lowStockItems.map((item) => ({
      variantId: item.id,
      productName: item.product ? item.product.name : null,
      variantName: item.name,
      stock: item.stock,
      minimumStock: item.minimumStock,
      shortage: item.minimumStock - item.stock,
    }));
  }

  /**
   * Explicitly set variant stock
   * @param {number|string} variantId
   * @param {number} quantity
   */
  async setVariantStock(variantId, quantity) {
    if (!variantId || isNaN(Number(variantId))) {
      throw new AppError('Invalid variant ID', 400);
    }
    const qty = Number(quantity);
    if (isNaN(qty) || qty < 0) {
      throw new AppError('Quantity must be a non-negative integer', 400);
    }

    const variant = await variantRepository.findById(variantId);
    if (!variant) {
      throw new AppError(`Variant with ID ${variantId} not found`, 404);
    }

    return variantRepository.updateStock(variantId, qty);
  }
}

module.exports = new InventoryService();
