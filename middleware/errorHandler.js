const logger = require('../config/logger');

function errorHandler(err, req, res, next) {
  logger.error(err.stack || err.message);

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      message: err.errors[0].message
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Duplicate value'
    });
  }

  return res.status(500).json({
    success: false,
    message: err.message || 'Server error'
  });
}

module.exports = errorHandler;
