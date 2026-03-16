const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');

const { reviewSchema, editSchema } = require('../validations/reviewValidation');
const reviewController = require('../controllers/reviewController');
router.post('/', authMiddleware, validate(reviewSchema), asyncHandler(reviewController.addReview));
router.put('/:id', authMiddleware, validate(editSchema), asyncHandler(reviewController.editReview));

module.exports = router;