const variantService = require('../services/variant.service');

class VariantController {
  async getAll(req, res, next) {
    try {
      const variants = await variantService.getAllVariants();
      res.status(200).json({
        success: true,
        data: variants,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const variant = await variantService.getVariantById(req.params.id);
      res.status(200).json({
        success: true,
        data: variant,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const variant = await variantService.createVariant(req.body);
      res.status(201).json({
        success: true,
        data: variant,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const variant = await variantService.updateVariant(req.params.id, req.body);
      res.status(200).json({
        success: true,
        data: variant,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await variantService.deleteVariant(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Variant deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new VariantController();
