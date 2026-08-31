const express = require('express');
const categoryRoutes = require('./category.routes');
const productRoutes = require('./product.routes');
const variantRoutes = require('./variant.routes');
const inventoryRoutes = require('./inventory.routes');
const stockOpnameRoutes = require('./stockOpname.routes');
const purchaseRoutes = require('./purchase.routes');

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
  });
});

router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/variants', variantRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/stock-opnames', stockOpnameRoutes);
router.use('/purchases', purchaseRoutes);

module.exports = router;
