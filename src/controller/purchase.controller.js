const purchaseService = require('../services/purchase.service');

class PurchaseController {
  async getAll(req, res, next) {
    try {
      const purchases = await purchaseService.getPurchases();
      res.status(200).json({
        success: true,
        data: purchases,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const purchase = await purchaseService.getPurchaseById(req.params.id);
      res.status(200).json({
        success: true,
        data: purchase,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const purchase = await purchaseService.createPurchase(req.body);
      res.status(201).json({
        success: true,
        data: purchase,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const purchase = await purchaseService.updatePurchase(req.params.id, req.body);
      res.status(200).json({
        success: true,
        data: purchase,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await purchaseService.deletePurchase(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Purchase deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PurchaseController();
