/**
 * Security Middleware
 * Comprehensive security protection against common vulnerabilities
 * 
 * @author Benedict Garcia
 * @description Prevents XSS, CSRF, crypto mining, and other attacks
 */

import { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import hpp from 'hpp';
import compression from 'compression';

/**
 * Apply all security middleware to the Express application
 */
export const securityMiddleware = (app: Application): void => {
    // Helmet - Sets various HTTP headers for security
    app.use(
        helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    scriptSrc: [
                        "'self'",
                        // Only allow scripts from trusted sources
                        // NO inline scripts to prevent crypto mining injection
                    ],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", 'data:', 'https:'],
                    connectSrc: ["'self'"],
                    fontSrc: ["'self'"],
                    objectSrc: ["'none'"],
                    mediaSrc: ["'self'"],
                    frameSrc: ["'none'"],
                    // Prevent crypto mining by blocking worker-src
                    workerSrc: ["'none'"],
                    childSrc: ["'none'"],
                },
            },
            // Prevent clickjacking
            frameguard: { action: 'deny' },
            // Hide X-Powered-By header
            hidePoweredBy: true,
            // Prevent MIME type sniffing
            noSniff: true,
            // Enable XSS filter
            xssFilter: true,
            // Prevent DNS prefetching
            dnsPrefetchControl: { allow: false },
            // Disable IE's download option
            ieNoOpen: true,
            // Strict transport security
            hsts: {
                maxAge: 31536000,
                includeSubDomains: true,
                preload: true,
            },
        })
    );

    // CORS configuration
    app.use(
        cors({
            origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
            allowedHeaders: ['Content-Type', 'Authorization'],
            maxAge: 86400, // 24 hours
        })
    );

    // Sanitize data to prevent NoSQL injection
    app.use(mongoSanitize());

    // Sanitize user input to prevent XSS attacks
    app.use(xss());

    // Prevent HTTP Parameter Pollution
    app.use(hpp());

    // Compress responses
    app.use(compression());

    // Additional custom security headers
    app.use((req, res, next) => {
        // Prevent crypto mining scripts
        res.setHeader('Permissions-Policy', 'interest-cohort=(), geolocation=(), microphone=(), camera=()');

        // Prevent browser from caching sensitive data
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');

        // Referrer policy
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

        // Feature policy to block potentially dangerous features
        res.setHeader(
            'Feature-Policy',
            "geolocation 'self'; microphone 'none'; camera 'none'; payment 'none'; usb 'none'"
        );

        next();
    });
};
