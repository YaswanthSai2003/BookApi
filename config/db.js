// sequelize initialize
// its to test the connection
const Sequelize = require('sequelize');
const dotenv = require('dotenv');
const logger = require('./logger');
//config from dotenv file
dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,process.env.DB_USER,process.env.DB_PASS,
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging:false
  }
);
//test the database connection and logs them
async function testConnection() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection has been established successfully.');
  } catch (err) {
    logger.error('Unable to connect to the database:', err);
    process.exit(1);
  }
}
module.exports = {sequelize,testConnection
};
