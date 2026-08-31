const categoryRepository = require('../repositories/category.repository');
const { AppError } = require('../middleware/errorHandler');

class CategoryService {
  async getAllCategories() {
    return categoryRepository.findAll();
  }

  async getCategoryById(id) {
    if (!id || isNaN(Number(id))) {
      throw new AppError('Invalid category ID', 400);
    }
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async createCategory(data) {
    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
      throw new AppError('Category name is required and cannot be empty', 400);
    }
    return categoryRepository.create({
      name: data.name.trim(),
    });
  }

  async updateCategory(id, data) {
    await this.getCategoryById(id);

    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
      throw new AppError('Category name is required and cannot be empty', 400);
    }

    return categoryRepository.update(id, {
      name: data.name.trim(),
    });
  }

  async deleteCategory(id) {
    await this.getCategoryById(id);

    const productCount = await categoryRepository.countProducts(id);
    if (productCount > 0) {
      throw new AppError(
        `Cannot delete category with ${productCount} associated product(s)`,
        400
      );
    }

    return categoryRepository.delete(id);
  }
}

module.exports = new CategoryService();
