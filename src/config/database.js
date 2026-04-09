/**
 * Prisma Client Singleton
 * Ensures a single database connection is shared across the application.
 */

const { PrismaClient } = require('@prisma/client');
const env = require('./env');

let prisma;

if (env.isProduction()) {
  prisma = new PrismaClient({
    log: ['error'],
  });
} else {
  // In development/test, reuse the same client across hot-reloads
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: env.isTest() ? [] : ['query', 'info', 'warn', 'error'],
    });
  }
  prisma = global.__prisma;
}

module.exports = prisma;
