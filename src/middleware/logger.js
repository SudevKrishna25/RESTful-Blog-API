/**
 * Winston Logger + Morgan HTTP Logger Configuration
 */

const winston = require('winston');
const morgan = require('morgan');
const path = require('path');
const env = require('../config/env');

// ─── Winston Logger ────────────────────────────────────────────
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, requestId, stack }) => {
    const rid = requestId ? `[${requestId}]` : '';
    const msg = stack || message;
    return `${timestamp} ${level.toUpperCase()} ${rid} ${msg}`;
  })
);

const transports = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      logFormat
    ),
    silent: env.isTest(),
  }),
];

// File transports for non-test environments
if (!env.isTest()) {
  const logDir = path.resolve(env.LOG_DIR);

  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: logFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      format: logFormat,
      maxsize: 5242880,
      maxFiles: 5,
    })
  );
}

const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  transports,
});

// ─── Morgan HTTP Request Logger ────────────────────────────────
const morganFormat = ':method :url :status :res[content-length] - :response-time ms :req[x-request-id]';

const morganMiddleware = morgan(morganFormat, {
  stream: {
    write: (message) => logger.http(message.trim()),
  },
  skip: () => env.isTest(),
});

module.exports = { logger, morganMiddleware };
