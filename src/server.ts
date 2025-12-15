/**
 * Main Server Entry Point
 * Webcast Technologies All-in-One Platform
 * 
 * @author Benedict Garcia
 * @description GPS Tracking, Fleet Management, Logistics & GIS Solutions
 */

import express, { Application } from 'express';
import dotenv from 'dotenv';
import { createServer, Server as HTTPServer } from 'http';
import { logger } from './common/utils/logger';
import { errorHandler } from './common/middleware/error-handler';
import { securityMiddleware } from './common/middleware/security';
import { requestLogger } from './common/middleware/request-logger';
import { rateLimiter } from './common/middleware/rate-limiter';
import { router } from './routes';
import { connectDatabases } from './config/database';

// Load environment variables
dotenv.config();

class Server {
    private app: Application;
    private httpServer: HTTPServer;
    private readonly port: number;

    constructor() {
        this.app = express();
        this.httpServer = createServer(this.app);
        this.port = parseInt(process.env.PORT || '3000', 10);

        this.initializeMiddleware();
        this.initializeRoutes();
        this.initializeErrorHandling();
    }

    /**
     * Initialize all middleware
     */
    private initializeMiddleware(): void {
        // Security middleware (helmet, cors, xss protection, etc.)
        securityMiddleware(this.app);

        // Body parsing middleware
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

        // Request logging
        this.app.use(requestLogger);

        // Rate limiting
        this.app.use(rateLimiter);
    }

    /**
     * Initialize application routes
     */
    private initializeRoutes(): void {
        // Health check endpoint
        this.app.get('/health', (req, res) => {
            res.status(200).json({
                success: true,
                message: 'Webcast Platform API is running',
                timestamp: new Date().toISOString(),
                author: 'Benedict Garcia',
            });
        });

        // API routes
        this.app.use('/api', router);

        // 404 handler
        this.app.use('*', (req, res) => {
            res.status(404).json({
                success: false,
                error: 'Route not found',
            });
        });
    }

    /**
     * Initialize error handling middleware
     */
    private initializeErrorHandling(): void {
        this.app.use(errorHandler);
    }

    /**
     * Start the server
     */
    public async start(): Promise<void> {
        try {
            // Connect to databases
            await connectDatabases();

            // Start HTTP server
            this.httpServer.listen(this.port, () => {
                logger.info(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   Webcast Technologies All-in-One Platform                    ║
║   Author: Benedict Garcia                                     ║
║                                                               ║
║   Server running on port ${this.port}                                ║
║   Environment: ${process.env.NODE_ENV || 'development'}                              ║
║   API Version: v1                                             ║
║                                                               ║
║   Health Check: http://localhost:${this.port}/health                  ║
║   API Endpoint: http://localhost:${this.port}/api/v1                  ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
        `);
            });

            // Graceful shutdown
            this.setupGracefulShutdown();
        } catch (error) {
            logger.error('Failed to start server:', error);
            process.exit(1);
        }
    }

    /**
     * Setup graceful shutdown handlers
     */
    private setupGracefulShutdown(): void {
        const shutdown = async (signal: string): Promise<void> => {
            logger.info(`${signal} received. Starting graceful shutdown...`);

            this.httpServer.close(() => {
                logger.info('HTTP server closed');
                process.exit(0);
            });

            // Force shutdown after 30 seconds
            setTimeout(() => {
                logger.error('Forced shutdown after timeout');
                process.exit(1);
            }, 30000);
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    }
}

// Start the server
const server = new Server();
server.start();

export default server;
