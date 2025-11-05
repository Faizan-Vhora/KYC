const express = require('express');
const router = express.Router();
const {
  getAllConfigs,
  getConfigByKey,
  createConfig,
  updateConfig,
  deleteConfig
} = require('../controllers/configController');
const { protect, authorize } = require('../middlewares/auth');

// All routes are protected
router.use(protect);

router.get('/', getAllConfigs);
router.get('/:key', getConfigByKey);

// Admin only routes
router.post('/', authorize('admin'), createConfig);
router.put('/:id', authorize('admin'), updateConfig);
router.delete('/:id', authorize('admin'), deleteConfig);

module.exports = router;
