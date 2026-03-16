const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');

const { addToListSchema } = require('../validations/readingListValidation');
const readingListController = require('../controllers/readingListController');

router.post('/add', authMiddleware, validate(addToListSchema), asyncHandler(readingListController.addToList));
router.delete('/remove/:bookId', authMiddleware, asyncHandler(readingListController.removeFromList));
router.get('/current', authMiddleware, asyncHandler(readingListController.getCurrent));
router.get('/read', authMiddleware, asyncHandler(readingListController.getRead));

module.exports = router;
