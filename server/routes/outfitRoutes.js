const express = require('express');
const router = express.Router();
const {
  generateOutfit,
  saveOutfit,
  getOutfitHistory,
  deleteOutfit,
  getOutfitStats,
} = require('../controllers/outfitController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate', protect, generateOutfit);
router.post('/save', protect, saveOutfit);
router.get('/history', protect, getOutfitHistory);
router.delete('/:id', protect, deleteOutfit);
router.get('/stats', protect, getOutfitStats);

module.exports = router;
