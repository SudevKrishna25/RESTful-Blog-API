/**
 * Server Entry Point
 * Starts the Express application and connects to the database.
 */

const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/database');
const { logger } = require('./middleware/logger');

const PORT = env.PORT;

async function startServer() {
  try {
    // Verify database connection
    await prisma.$connect();
    logger.info('✅ Database connected successfully.');

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`🚀 InnoBYTES Blog API server running on port ${PORT}`);
      logger.info(`📚 API Docs: http://localhost:${PORT}/api-docs`);
      logger.info(`🏥 Health Check: http://localhost:${PORT}/health`);
      logger.info(`🌍 Environment: ${env.NODE_ENV}`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      logger.info(`\n${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        logger.info('Database connection closed.');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown due to timeout.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
