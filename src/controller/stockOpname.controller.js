const stockOpnameService = require('../services/stockOpname.service');

class StockOpnameController {
  async getAll(req, res, next) {
    try {
      const opnames = await stockOpnameService.getAllStockOpnames();
      res.status(200).json({
        success: true,
        data: opnames,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const opname = await stockOpnameService.getStockOpnameById(req.params.id);
      res.status(200).json({
        success: true,
        data: opname,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const opname = await stockOpnameService.createStockOpname(req.body);
      res.status(201).json({
        success: true,
        data: opname,
      });
    } catch (error) {
      next(error);
    }
  }

  async addItem(req, res, next) {
    try {
      const item = await stockOpnameService.addItem(req.params.id, req.body);
      res.status(201).json({
        success: true,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateItem(req, res, next) {
    try {
      const item = await stockOpnameService.updateItem(
        req.params.id,
        req.params.itemId,
        req.body
      );
      res.status(200).json({
        success: true,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  async complete(req, res, next) {
    try {
      const opname = await stockOpnameService.completeStockOpname(req.params.id);
      res.status(200).json({
        success: true,
        data: opname,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StockOpnameController();
