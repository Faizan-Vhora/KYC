const express = require('express');
const router = express.Router();
const {
  submitKYC,
  getAllKYC,
  getKYCById,
  updateKYCStatus,
  getMyKYC
} = require('../controllers/kycController');
const { protect, authorize } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Protected routes for all authenticated users
router.post(
  '/submit',
  protect,
  upload.fields([
    { name: 'panCardDocument', maxCount: 1 },
    { name: 'gstDocument', maxCount: 1 }
  ]),
  submitKYC
);
router.get('/my-kyc', protect, getMyKYC);

// Protected routes for admin only
router.get('/all', protect, authorize('admin'), getAllKYC);
router.get('/:id', protect, getKYCById);
router.put('/:id/status', protect, authorize('admin'), updateKYCStatus);

module.exports = router;
