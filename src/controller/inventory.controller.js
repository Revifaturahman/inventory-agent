const inventoryService = require('../services/inventory.service');

class InventoryController {
  async getLowStock(req, res, next) {
    try {
      const lowStockVariants = await inventoryService.getLowStockVariants();
      res.status(200).json({
        success: true,
        data: lowStockVariants,
      });
    } catch (error) {
      next(error);
    }
  }

  async getStock(req, res, next) {
    try {
      const stockData = await inventoryService.getVariantStock(req.params.variantId);
      res.status(200).json({
        success: true,
        data: stockData,
      });
    } catch (error) {
      next(error);
    }
  }

  async setStock(req, res, next) {
    try {
      const updated = await inventoryService.setVariantStock(
        req.params.variantId,
        req.body.quantity
      );
      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new InventoryController();
