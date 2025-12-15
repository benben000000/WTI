/**
 * Main API Router
 * Routes all API requests to appropriate modules
 * 
 * @author Benedict Garcia
 */

import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';

const router = Router();

/**
 * API Version 1 Routes
 */
const v1Router = Router();

// Authentication routes
v1Router.use('/auth', authRoutes);

// Health check for API
v1Router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API v1 is healthy',
        timestamp: new Date().toISOString(),
    });
});

// Mount v1 routes
router.use('/v1', v1Router);

export { router };
