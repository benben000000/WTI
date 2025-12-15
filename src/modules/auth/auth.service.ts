/**
 * Authentication Service
 * Business logic for authentication operations
 * 
 * @author Benedict Garcia
 */

import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../../common/middleware/error-handler';
import { generateToken, generateRefreshToken } from '../../common/middleware/auth';
import { getMySQL } from '../../config/database';
import { logger } from '../../common/utils/logger';

interface RegisterDTO {
    email: string;
    password: string;
    name: string;
    organizationName: string;
}

interface User {
    id: string;
    email: string;
    name: string;
    organizationId: string;
    role: string;
    createdAt: Date;
}

export class AuthService {
    /**
     * Register a new user
     */
    public async register(dto: RegisterDTO): Promise<{
        user: Omit<User, 'password'>;
        accessToken: string;
        refreshToken: string;
    }> {
        const db = getMySQL();

        try {
            // Check if user already exists
            const [existingUsers] = await db.execute(
                'SELECT id FROM users WHERE email = ?',
                [dto.email]
            );

            if (Array.isArray(existingUsers) && existingUsers.length > 0) {
                throw new AppError('User with this email already exists', 409);
            }

            // Create organization first
            const organizationId = uuidv4();
            await db.execute(
                'INSERT INTO organizations (id, name, created_at) VALUES (?, ?, NOW())',
                [organizationId, dto.organizationName]
            );

            // Hash password
            const hashedPassword = await bcrypt.hash(dto.password, 12);

            // Create user
            const userId = uuidv4();
            await db.execute(
                `INSERT INTO users (id, email, password, name, organization_id, role, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
                [userId, dto.email, hashedPassword, dto.name, organizationId, 'admin']
            );

            // Generate tokens
            const tokenPayload = {
                id: userId,
                email: dto.email,
                organizationId,
                role: 'admin',
            };

            const accessToken = generateToken(tokenPayload);
            const refreshToken = generateRefreshToken(tokenPayload);

            logger.info(`New user registered: ${dto.email}`);

            return {
                user: {
                    id: userId,
                    email: dto.email,
                    name: dto.name,
                    organizationId,
                    role: 'admin',
                    createdAt: new Date(),
                },
                accessToken,
                refreshToken,
            };
        } catch (error) {
            logger.error('Registration error:', error);
            throw error;
        }
    }

    /**
     * Login user
     */
    public async login(
        email: string,
        password: string
    ): Promise<{
        user: Omit<User, 'password'>;
        accessToken: string;
        refreshToken: string;
    }> {
        const db = getMySQL();

        try {
            // Find user
            const [users] = await db.execute(
                'SELECT id, email, password, name, organization_id, role FROM users WHERE email = ?',
                [email]
            );

            if (!Array.isArray(users) || users.length === 0) {
                throw new AppError('Invalid email or password', 401);
            }

            const user = users[0] as any;

            // Verify password
            const isPasswordValid = await bcrypt.compare(password, user.password);

            if (!isPasswordValid) {
                throw new AppError('Invalid email or password', 401);
            }

            // Generate tokens
            const tokenPayload = {
                id: user.id,
                email: user.email,
                organizationId: user.organization_id,
                role: user.role,
            };

            const accessToken = generateToken(tokenPayload);
            const refreshToken = generateRefreshToken(tokenPayload);

            logger.info(`User logged in: ${email}`);

            return {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    organizationId: user.organization_id,
                    role: user.role,
                    createdAt: user.created_at,
                },
                accessToken,
                refreshToken,
            };
        } catch (error) {
            logger.error('Login error:', error);
            throw error;
        }
    }

    /**
     * Refresh access token
     */
    public async refreshToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }> {
        // In a real application, you would verify the refresh token
        // and generate new tokens. For now, this is a placeholder.
        throw new AppError('Refresh token functionality not yet implemented', 501);
    }

    /**
     * Get user by ID
     */
    public async getUserById(userId: string): Promise<Omit<User, 'password'>> {
        const db = getMySQL();

        try {
            const [users] = await db.execute(
                'SELECT id, email, name, organization_id, role, created_at FROM users WHERE id = ?',
                [userId]
            );

            if (!Array.isArray(users) || users.length === 0) {
                throw new AppError('User not found', 404);
            }

            const user = users[0] as any;

            return {
                id: user.id,
                email: user.email,
                name: user.name,
                organizationId: user.organization_id,
                role: user.role,
                createdAt: user.created_at,
            };
        } catch (error) {
            logger.error('Get user error:', error);
            throw error;
        }
    }
}
