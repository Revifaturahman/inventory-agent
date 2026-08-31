const express = require('express');
const variantController = require('../controller/variant.controller');

const router = express.Router();

router.get('/', (req, res, next) => variantController.getAll(req, res, next));
router.get('/:id', (req, res, next) => variantController.getById(req, res, next));
router.post('/', (req, res, next) => variantController.create(req, res, next));
router.put('/:id', (req, res, next) => variantController.update(req, res, next));
router.delete('/:id', (req, res, next) => variantController.delete(req, res, next));

module.exports = router;
