/**
 * Authentication Middleware
 * JWT-based authentication and authorization
 * 
 * @author Benedict Garcia
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './error-handler';

/**
 * Extended Request interface with user property
 */
export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        organizationId: string;
        role: string;
    };
}

/**
 * JWT payload interface
 */
interface JWTPayload {
    id: string;
    email: string;
    organizationId: string;
    role: string;
}

/**
 * Verify JWT token and attach user to request
 */
export const authenticate = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('No authentication token provided', 401);
        }

        const token = authHeader.split(' ')[1];

        // Verify token
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new AppError('JWT secret not configured', 500, false);
        }

        const decoded = jwt.verify(token, jwtSecret) as JWTPayload;

        // Attach user to request
        req.user = {
            id: decoded.id,
            email: decoded.email,
            organizationId: decoded.organizationId,
            role: decoded.role,
        };

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            next(new AppError('Invalid authentication token', 401));
        } else if (error instanceof jwt.TokenExpiredError) {
            next(new AppError('Authentication token expired', 401));
        } else {
            next(error);
        }
    }
};

/**
 * Authorize user based on roles
 */
export const authorize = (...allowedRoles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            return next(new AppError('User not authenticated', 401));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(
                new AppError('You do not have permission to perform this action', 403)
            );
        }

        next();
    };
};

/**
 * Generate JWT token
 */
export const generateToken = (payload: JWTPayload): string => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new AppError('JWT secret not configured', 500, false);
    }

    return jwt.sign(payload, jwtSecret, {
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    });
};

/**
 * Generate refresh token
 */
export const generateRefreshToken = (payload: JWTPayload): string => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new AppError('JWT secret not configured', 500, false);
    }

    return jwt.sign(payload, jwtSecret, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });
};
