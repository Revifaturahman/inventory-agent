const express = require('express');
const purchaseController = require('../controller/purchase.controller');

const router = express.Router();

router.get('/', (req, res, next) => purchaseController.getAll(req, res, next));
router.get('/:id', (req, res, next) => purchaseController.getById(req, res, next));
router.post('/', (req, res, next) => purchaseController.create(req, res, next));
router.put('/:id', (req, res, next) => purchaseController.update(req, res, next));
router.delete('/:id', (req, res, next) => purchaseController.delete(req, res, next));

module.exports = router;
