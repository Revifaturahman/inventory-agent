const variantRepository = require('../repositories/variant.repository');
const productRepository = require('../repositories/product.repository');
const { AppError } = require('../middleware/errorHandler');

class VariantService {
  async getAllVariants() {
    return variantRepository.findAll();
  }

  async getVariantById(id) {
    if (!id || isNaN(Number(id))) {
      throw new AppError('Invalid variant ID', 400);
    }
    const variant = await variantRepository.findById(id);
    if (!variant) {
      throw new AppError('Variant not found', 404);
    }
    return variant;
  }

  async createVariant(data) {
    if (!data.productId || isNaN(Number(data.productId))) {
      throw new AppError('Valid productId is required', 400);
    }

    const product = await productRepository.findById(data.productId);
    if (!product) {
      throw new AppError(`Product with ID ${data.productId} not found`, 404);
    }

    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
      throw new AppError('Variant name is required and cannot be empty', 400);
    }

    if (!data.sku || typeof data.sku !== 'string' || !data.sku.trim()) {
      throw new AppError('Variant SKU is required and cannot be empty', 400);
    }

    const existingSku = await variantRepository.findBySku(data.sku.trim());
    if (existingSku) {
      throw new AppError(`Variant with SKU '${data.sku.trim()}' already exists`, 409);
    }

    const stock = data.stock !== undefined ? Number(data.stock) : 0;
    if (isNaN(stock) || stock < 0) {
      throw new AppError('Stock must be a non-negative integer', 400);
    }

    const minimumStock = data.minimumStock !== undefined ? Number(data.minimumStock) : 0;
    if (isNaN(minimumStock) || minimumStock < 0) {
      throw new AppError('minimumStock must be a non-negative integer', 400);
    }

    return variantRepository.create({
      productId: Number(data.productId),
      name: data.name.trim(),
      sku: data.sku.trim(),
      stock,
      minimumStock,
    });
  }

  async updateVariant(id, data) {
    const existing = await this.getVariantById(id);

    if (data.productId !== undefined) {
      if (isNaN(Number(data.productId))) {
        throw new AppError('Invalid productId', 400);
      }
      const product = await productRepository.findById(data.productId);
      if (!product) {
        throw new AppError(`Product with ID ${data.productId} not found`, 404);
      }
    }

    if (data.name !== undefined) {
      if (typeof data.name !== 'string' || !data.name.trim()) {
        throw new AppError('Variant name cannot be empty', 400);
      }
    }

    if (data.sku !== undefined) {
      if (typeof data.sku !== 'string' || !data.sku.trim()) {
        throw new AppError('Variant SKU cannot be empty', 400);
      }
      const existingSku = await variantRepository.findBySku(data.sku.trim());
      if (existingSku && existingSku.id !== existing.id) {
        throw new AppError(`Variant with SKU '${data.sku.trim()}' already exists`, 409);
      }
    }

    if (data.stock !== undefined) {
      const stock = Number(data.stock);
      if (isNaN(stock) || stock < 0) {
        throw new AppError('Stock must be a non-negative integer', 400);
      }
    }

    if (data.minimumStock !== undefined) {
      const minimumStock = Number(data.minimumStock);
      if (isNaN(minimumStock) || minimumStock < 0) {
        throw new AppError('minimumStock must be a non-negative integer', 400);
      }
    }

    return variantRepository.update(id, data);
  }

  async deleteVariant(id) {
    await this.getVariantById(id);

    const opnameCount = await variantRepository.countStockOpnameItems(id);
    if (opnameCount > 0) {
      throw new AppError(
        `Cannot delete variant with ${opnameCount} linked stock opname record(s)`,
        400
      );
    }

    const purchaseCount = await variantRepository.countPurchaseItems(id);
    if (purchaseCount > 0) {
      throw new AppError(
        `Cannot delete variant with ${purchaseCount} linked purchase item(s)`,
        400
      );
    }

    return variantRepository.delete(id);
  }
}

module.exports = new VariantService();
