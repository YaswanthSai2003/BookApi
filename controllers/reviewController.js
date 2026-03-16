const Review = require('../models/review');
const ReadingList = require('../models/readingList');
const logger = require('../config/logger');

// post a review
async function addReview(req, res) {
  const userId = req.user.id;
  const bookId = req.body.bookId;
  const content = req.body.content;
  const rating = req.body.rating;

  const listItem = await ReadingList.findOne({
    where: { userId: userId, bookId: bookId }
  });

  if (!listItem) {
    return res.status(400).json({
      success: false,
      message: 'You can review only if the book is in your list'
    });
  }

  const existing = await Review.findOne({ where: { readingListId: listItem.id } });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'You already reviewed this book'
    });
  }

  const review = await Review.create({
    readingListId: listItem.id,
    content: content,
    rating: rating
  });

  logger.info('Review added by user ' + userId + ' for book ' + bookId);

  return res.status(201).json({
    success: true,
    message: 'Review added',
    data: review
  });
}
//edit review
async function editReview(req, res) {
  const userId = req.user.id;
  const reviewId = parseInt(req.params.id, 10);

  const review = await Review.findByPk(reviewId);
  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found' });
  }


  const listItem = await ReadingList.findByPk(review.readingListId);
  if (!listItem || listItem.userId !== userId) {
    return res.status(403).json({ success: false, message: 'Not allowed' });
  }

  review.content = req.body.content;
  review.rating = req.body.rating;
  await review.save();

  logger.info('Review edited by user ' + userId + ' reviewId ' + reviewId);

  return res.json({
    success: true,
    message: 'Review updated',
    data: review
  });
}

module.exports = { addReview, editReview };