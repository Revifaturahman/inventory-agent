const express = require('express');
const inventoryController = require('../controller/inventory.controller');

const router = express.Router();

router.get('/low-stock', (req, res, next) => inventoryController.getLowStock(req, res, next));
router.get('/stock/:variantId', (req, res, next) => inventoryController.getStock(req, res, next));
router.post('/stock/:variantId', (req, res, next) => inventoryController.setStock(req, res, next));

module.exports = router;
