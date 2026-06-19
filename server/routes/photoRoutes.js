const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { analyzePhoto, recommendPhotoOutfit } = require('../controllers/photoController');

router.post('/analyze', protect, upload.single('image'), analyzePhoto);
router.post('/recommend', protect, recommendPhotoOutfit);

module.exports = router;
