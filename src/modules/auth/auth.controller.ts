/**
 * Authentication Controller
 * Handles authentication-related HTTP requests
 * 
 * @author Benedict Garcia
 */

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../common/middleware/auth';
import { AuthService } from './auth.service';
import { asyncHandler, AppError } from '../../common/middleware/error-handler';
import { body, validationResult } from 'express-validator';

export class AuthController {
    private authService: AuthService;

    constructor() {
        this.authService = new AuthService();
    }

    /**
     * Register a new user
     */
    public register = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
        // Validate input
        await body('email').isEmail().normalizeEmail().run(req);
        await body('password').isLength({ min: 8 }).run(req);
        await body('name').trim().notEmpty().run(req);
        await body('organizationName').trim().notEmpty().run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('Validation failed: ' + errors.array()[0].msg, 400);
        }

        const { email, password, name, organizationName } = req.body;

        const result = await this.authService.register({
            email,
            password,
            name,
            organizationName,
        });

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: result,
        });
    });

    /**
     * Login user
     */
    public login = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
        // Validate input
        await body('email').isEmail().normalizeEmail().run(req);
        await body('password').notEmpty().run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('Validation failed: ' + errors.array()[0].msg, 400);
        }

        const { email, password } = req.body;

        const result = await this.authService.login(email, password);

        res.json({
            success: true,
            message: 'Login successful',
            data: result,
        });
    });

    /**
     * Refresh access token
     */
    public refreshToken = asyncHandler(
        async (req: AuthRequest, res: Response, next: NextFunction) => {
            await body('refreshToken').notEmpty().run(req);

            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new AppError('Refresh token is required', 400);
            }

            const { refreshToken } = req.body;

            const result = await this.authService.refreshToken(refreshToken);

            res.json({
                success: true,
                message: 'Token refreshed successfully',
                data: result,
            });
        }
    );

    /**
     * Get current user profile
     */
    public getCurrentUser = asyncHandler(
        async (req: AuthRequest, res: Response, next: NextFunction) => {
            if (!req.user) {
                throw new AppError('User not authenticated', 401);
            }

            const user = await this.authService.getUserById(req.user.id);

            res.json({
                success: true,
                data: user,
            });
        }
    );

    /**
     * Logout user
     */
    public logout = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
        // In a real application, you would invalidate the token here
        // For now, we'll just return a success message
        res.json({
            success: true,
            message: 'Logout successful',
        });
    });
}
