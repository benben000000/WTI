/**
 * Request Logger Middleware
 * Logs all HTTP requests for monitoring and debugging
 * 
 * @author Benedict Garcia
 */

import morgan from 'morgan';
import { logger } from '../utils/logger';
import { Request, Response } from 'express';

/**
 * Custom Morgan token for request body (sanitized)
 */
morgan.token('body', (req: Request) => {
    if (req.body && Object.keys(req.body).length > 0) {
        // Sanitize sensitive data
        const sanitized = { ...req.body };
        if (sanitized.password) sanitized.password = '[REDACTED]';
        if (sanitized.token) sanitized.token = '[REDACTED]';
        if (sanitized.apiKey) sanitized.apiKey = '[REDACTED]';
        return JSON.stringify(sanitized);
    }
    return '';
});

/**
 * Custom Morgan token for response time in milliseconds
 */
morgan.token('response-time-ms', (req: Request, res: Response) => {
    const responseTime = res.getHeader('X-Response-Time');
    return responseTime ? `${responseTime}ms` : '';
});

/**
 * Morgan format for development
 */
const devFormat = ':method :url :status :response-time ms - :res[content-length]';

/**
 * Morgan format for production
 */
const prodFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms';

/**
 * Request logger middleware
 */
export const requestLogger = morgan(
    process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
    {
        stream: {
            write: (message: string) => {
                logger.http(message.trim());
            },
        },
        // Skip logging for health checks
        skip: (req: Request) => req.path === '/health',
    }
);
