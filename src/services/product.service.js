const productRepository = require('../repositories/product.repository');
const categoryRepository = require('../repositories/category.repository');
const { AppError } = require('../middleware/errorHandler');

class ProductService {
  async getAllProducts() {
    return productRepository.findAll();
  }

  async getProductById(id) {
    if (!id || isNaN(Number(id))) {
      throw new AppError('Invalid product ID', 400);
    }
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async createProduct(data) {
    if (!data.categoryId || isNaN(Number(data.categoryId))) {
      throw new AppError('Valid categoryId is required', 400);
    }

    const category = await categoryRepository.findById(data.categoryId);
    if (!category) {
      throw new AppError(`Category with ID ${data.categoryId} not found`, 404);
    }

    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
      throw new AppError('Product name is required and cannot be empty', 400);
    }

    if (!data.sku || typeof data.sku !== 'string' || !data.sku.trim()) {
      throw new AppError('Product SKU is required and cannot be empty', 400);
    }

    const existingSku = await productRepository.findBySku(data.sku.trim());
    if (existingSku) {
      throw new AppError(`Product with SKU '${data.sku.trim()}' already exists`, 409);
    }

    const minimumStock = data.minimumStock !== undefined ? Number(data.minimumStock) : 0;
    if (isNaN(minimumStock) || minimumStock < 0) {
      throw new AppError('minimumStock must be a non-negative integer', 400);
    }

    return productRepository.create({
      categoryId: Number(data.categoryId),
      name: data.name.trim(),
      sku: data.sku.trim(),
      minimumStock,
    });
  }

  async updateProduct(id, data) {
    const existing = await this.getProductById(id);

    if (data.categoryId !== undefined) {
      if (isNaN(Number(data.categoryId))) {
        throw new AppError('Invalid categoryId', 400);
      }
      const category = await categoryRepository.findById(data.categoryId);
      if (!category) {
        throw new AppError(`Category with ID ${data.categoryId} not found`, 404);
      }
    }

    if (data.name !== undefined) {
      if (typeof data.name !== 'string' || !data.name.trim()) {
        throw new AppError('Product name cannot be empty', 400);
      }
    }

    if (data.sku !== undefined) {
      if (typeof data.sku !== 'string' || !data.sku.trim()) {
        throw new AppError('Product SKU cannot be empty', 400);
      }
      const existingSku = await productRepository.findBySku(data.sku.trim());
      if (existingSku && existingSku.id !== existing.id) {
        throw new AppError(`Product with SKU '${data.sku.trim()}' already exists`, 409);
      }
    }

    if (data.minimumStock !== undefined) {
      const minimumStock = Number(data.minimumStock);
      if (isNaN(minimumStock) || minimumStock < 0) {
        throw new AppError('minimumStock must be a non-negative integer', 400);
      }
    }

    return productRepository.update(id, data);
  }

  async deleteProduct(id) {
    await this.getProductById(id);

    const variantCount = await productRepository.countVariants(id);
    if (variantCount > 0) {
      throw new AppError(
        `Cannot delete product with ${variantCount} associated variant(s)`,
        400
      );
    }

    return productRepository.delete(id);
  }
}

module.exports = new ProductService();
