const express = require('express');
const router = express.Router();

const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const requireAdmin = require('../middleware/roleMiddleware');
const validate = require('../middleware/validate');

const { bookSchema } = require('../validations/bookValidation');
const bookController = require('../controllers/bookController');

// for all
router.get('/', asyncHandler(bookController.getBooks));

// admin role
router.post('/', authMiddleware, requireAdmin, validate(bookSchema), asyncHandler(bookController.createBook));
router.put('/:id', authMiddleware, requireAdmin, validate(bookSchema), asyncHandler(bookController.updateBook));
router.delete('/:id', authMiddleware, requireAdmin, asyncHandler(bookController.deleteBook));

module.exports = router;