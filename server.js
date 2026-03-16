const express = require('express');
const dotenv = require('dotenv');
dotenv.config();

const helmet = require('helmet');
const cors = require('cors');
const cookieParser=require('cookie-parser');
//refresh token
const RefreshToken=require('./models/refreshToken');

const logger = require('./config/logger');
const { sequelize, testConnection } = require('./config/db');
const { connectRedis } = require('./config/redis');
const errorHandler = require('./middleware/errorHandler');

// models
const User = require('./models/user');
const Book = require('./models/book');
const ReadingList = require('./models/readingList');
const Review = require('./models/review');

// routes
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const listRoutes = require('./routes/list');
const reviewRoutes = require('./routes/review');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(cookieParser())
// health
app.get('/', function (req, res) {
  res.json({ success: true, message: 'Reading List API' });
});

// routes
app.use('/auth', authRoutes);
app.use('/books', bookRoutes);
app.use('/list', listRoutes);
app.use('/review', reviewRoutes);

// associations cascade

User.hasMany(ReadingList, { foreignKey: 'userId', onDelete: 'CASCADE' });
ReadingList.belongsTo(User, { foreignKey: 'userId' });

Book.hasMany(ReadingList, { foreignKey: 'bookId', onDelete: 'CASCADE' });
ReadingList.belongsTo(Book, { foreignKey: 'bookId' });

ReadingList.hasOne(Review, { foreignKey: 'readingListId', onDelete: 'CASCADE' });
Review.belongsTo(ReadingList, { foreignKey: 'readingListId' });
//Refresh token
User.hasMany(RefreshToken, { foreignKey: 'userId', onDelete: 'CASCADE' });
RefreshToken.belongsTo(User, { foreignKey: 'userId' });

app.use(function (req, res) {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// global error handler
app.use(errorHandler);
const PORT = process.env.PORT || 5000;

async function start() {
  await testConnection();
  await sequelize.sync({ alter: true });
  await connectRedis();

  app.listen(PORT, function () {
    logger.info('Server started on port ' + PORT);
    console.log('Server started on port ' + PORT);
  });
}

start();