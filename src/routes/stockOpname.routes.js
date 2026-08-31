const express = require('express');
const stockOpnameController = require('../controller/stockOpname.controller');

const router = express.Router();

router.get('/', (req, res, next) => stockOpnameController.getAll(req, res, next));
router.get('/:id', (req, res, next) => stockOpnameController.getById(req, res, next));
router.post('/', (req, res, next) => stockOpnameController.create(req, res, next));
router.post('/:id/items', (req, res, next) => stockOpnameController.addItem(req, res, next));
router.put('/:id/items/:itemId', (req, res, next) => stockOpnameController.updateItem(req, res, next));
router.post('/:id/complete', (req, res, next) => stockOpnameController.complete(req, res, next));

module.exports = router;
