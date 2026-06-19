const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getWardrobe,
  saveOutfitToWardrobe,
  saveProductToWardrobe,
  savePhotoToWardrobe,
  deleteOutfitFromWardrobe,
  deleteProductFromWardrobe,
  deletePhotoFromWardrobe,
} = require('../controllers/wardrobeController');

router.get('/', protect, getWardrobe);
router.post('/outfit', protect, saveOutfitToWardrobe);
router.post('/product', protect, saveProductToWardrobe);
router.post('/photo', protect, savePhotoToWardrobe);
router.delete('/outfit/:id', protect, deleteOutfitFromWardrobe);
router.delete('/product/:id', protect, deleteProductFromWardrobe);
router.delete('/photo/:id', protect, deletePhotoFromWardrobe);

module.exports = router;
