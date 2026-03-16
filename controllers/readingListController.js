const ReadingList = require('../models/readingList');
const Book = require('../models/book');
const logger = require('../config/logger');

// add to list
async function addToList(req, res) {
  const userId = req.user.id;
  const bookId = req.body.bookId;
  const type = req.body.type;
  const book = await Book.findByPk(bookId);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
  const where = { userId: userId, bookId: bookId };
  const existing = await ReadingList.findOne({ where: where });
  if (existing) {
    existing.type = type;
    await existing.save();
    logger.info(`Reading list updated for user  ${userId}  book  ${bookId}   type ${type}`);
    return res.json({ success: true, message: 'Reading list updated', data: existing });
  }
  const item = await ReadingList.create({ userId: userId, bookId: bookId, type: type });    
  logger.info(`Reading list added for user  ${userId}  book  ${bookId}   type ${type}`);
  return res.status(201).json({ success: true, message: 'Book added to list', data: item });
}
// remove from the list
async function removeFromList(req, res) {
  const userId = req.user.id;
  const bookId = parseInt(req.params.bookId, 10);
  const item = await ReadingList.findOne({ where: { userId: userId, bookId: bookId } });
  if (!item) return res.status(404).json({ success: false, message: 'Book not in your list' });
  await item.destroy();
  logger.info(`Reading list removed for user ${userId}  book  ${bookId}`);
  return res.json({ success: true, message: 'Book removed from list' });
}
function listByType(type) {
  return async function (req, res) {
    const userId = req.user.id;

    const items = await ReadingList.findAll({
      where: { userId: userId, type: type },
      include: [{ model: Book }],
      order: [['id', 'DESC']]
    });

    return res.json({ success: true, data: items });
  };
}
// get currewnt books
const getCurrent = listByType('CURRENTLY_READING');
// get read books
const getRead = listByType('ALREADY_READ');
module.exports = {addToList,removeFromList,getCurrent,
  getRead
};
