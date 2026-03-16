const winston = require('winston');
require('winston-daily-rotate-file'); // register the transport

// create a daily rotate transport
const dailyRotateFileTransport = new winston.transports.DailyRotateFile({
  filename: 'logs/app-%DATE%.log', 
  datePattern: 'YYYY-MM-DD',       
  zippedArchive: true,             
  maxSize: '20m',                  
  maxFiles: '14d',                 
  level: 'info'
});

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(info => `${info.timestamp} [${info.level.toUpperCase()}]: ${info.message}`)
  ),
  transports: [
    new winston.transports.Console(), 
    dailyRotateFileTransport          
  ]
});

module.exports = logger;
