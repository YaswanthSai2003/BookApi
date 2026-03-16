const Book = require('../models/book');
const logger = require('../config/logger');
const { getRedisClient } = require('../config/redis');

const CACHE_TTL_SECONDS = 60 * 5; 

async function clearBooksCache() {
  const redis = getRedisClient();
  if (!redis || !redis.isOpen) return;


  const keys = await redis.keys('books:page:*');
  if (keys && keys.length) await redis.del(keys);
}

// Pagination purpose
async function getBooks(req, res) {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);

  const safePage = page > 0 ? page : 1;
  const safeLimit = limit > 0 && limit <= 100 ? limit : 10;

  const offset = (safePage - 1) * safeLimit;
  const cacheKey = 'books:page:' + safePage + ':limit:' + safeLimit;

  const redis = getRedisClient();

  if (redis && redis.isOpen) {
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({
        success: true,
        source: 'redis',
        page: safePage,
        limit: safeLimit,
        data: JSON.parse(cached)
      });
    }
  }

  const result = await Book.findAndCountAll({
    order: [['id', 'ASC']],
    limit: safeLimit,
    offset: offset
  });

  const payload = {
    total: result.count,
    totalPages: Math.ceil(result.count / safeLimit),
    books: result.rows
  };

  if (redis && redis.isOpen) {
    await redis.setEx(cacheKey, CACHE_TTL_SECONDS, JSON.stringify(payload));
  }

  logger.info('Books fetched from DB for page ' + safePage + ' limit ' + safeLimit);

  return res.json({
    success: true,
    source: 'db',
    page: safePage,
    limit: safeLimit,
    data: payload
  });
}

// create the books
async function createBook(req, res) {
  const book = await Book.create({
    title: req.body.title,
    author: req.body.author,
    description: req.body.description
  });

  await clearBooksCache();
  logger.info('Book added: ' + book.title);

  return res.status(201).json({ success: true, message: 'Book created', data: book });
}

// put the books
async function updateBook(req, res) {
  const id = parseInt(req.params.id, 10);

  const book = await Book.findByPk(id);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

  book.title = req.body.title;
  book.author = req.body.author;
  book.description = req.body.description;
  await book.save();

  await clearBooksCache();
  logger.info('Book updated: ' + book.title);

  return res.json({ success: true, message: 'Book updated', data: book });
}

// delete the books
async function deleteBook(req, res) {
  const id = parseInt(req.params.id, 10);

  const book = await Book.findByPk(id);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

  await book.destroy();

  await clearBooksCache();
  logger.info('Book deleted: ' + id);

  return res.json({ success: true, message: 'Book deleted' });
}

module.exports = { getBooks, createBook, updateBook, deleteBook };