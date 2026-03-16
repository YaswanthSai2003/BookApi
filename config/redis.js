const { createClient } = require('redis');
const logger = require('./logger');

let client;

function getRedisClient() {
  if (client) return client;

  client = createClient({
    url: process.env.REDIS_URI || 'redis://127.0.0.1:6379'
  });

  client.on('connect', function () {
    logger.info('Redis is connecting');
  });

  client.on('ready', function () {
    logger.info('Redis is connected');
  });

  client.on('error', function (err) {
    logger.error('Redis error: ' + err.message);
  });

  return client;
}

async function connectRedis() {
  const c = getRedisClient();
  if (!c.isOpen) await c.connect();
  return c;
}

module.exports = { getRedisClient, connectRedis };