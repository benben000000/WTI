/**
 * Database Configuration
 * Handles connections to MySQL, MongoDB, and Redis
 * 
 * @author Benedict Garcia
 */

import { createConnection, Connection } from 'mysql2/promise';
import { MongoClient, Db } from 'mongodb';
import { createClient, RedisClientType } from 'redis';
import { logger } from '../common/utils/logger';

// Database connection instances
let mysqlConnection: Connection | null = null;
let mongoDb: Db | null = null;
let redisClient: RedisClientType | null = null;

/**
 * Connect to MySQL database
 */
export const connectMySQL = async (): Promise<Connection> => {
    try {
        const connection = await createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '3306', 10),
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'webcast_platform',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
        });

        mysqlConnection = connection;
        logger.info('✓ MySQL database connected successfully');
        return connection;
    } catch (error) {
        logger.error('Failed to connect to MySQL:', error);
        throw error;
    }
};

/**
 * Connect to MongoDB database
 */
export const connectMongoDB = async (): Promise<Db> => {
    try {
        const mongoUrl = process.env.MONGODB_URL || 'mongodb://localhost:27017';
        const dbName = process.env.MONGODB_DB_NAME || 'webcast_platform';

        const client = new MongoClient(mongoUrl);
        await client.connect();

        mongoDb = client.db(dbName);
        logger.info('✓ MongoDB database connected successfully');
        return mongoDb;
    } catch (error) {
        logger.error('Failed to connect to MongoDB:', error);
        throw error;
    }
};

/**
 * Connect to Redis cache
 */
export const connectRedis = async (): Promise<RedisClientType> => {
    try {
        const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

        const client = createClient({
            url: redisUrl,
        });

        client.on('error', (err) => logger.error('Redis Client Error:', err));
        client.on('connect', () => logger.info('✓ Redis cache connected successfully'));

        await client.connect();
        redisClient = client;
        return client;
    } catch (error) {
        logger.error('Failed to connect to Redis:', error);
        throw error;
    }
};

/**
 * Connect to all databases
 */
export const connectDatabases = async (): Promise<void> => {
    logger.info('Connecting to databases...');

    try {
        // Connect to MySQL
        await connectMySQL();

        // Connect to MongoDB
        await connectMongoDB();

        // Connect to Redis
        await connectRedis();

        logger.info('✓ All databases connected successfully');
    } catch (error) {
        logger.error('Failed to connect to databases:', error);
        throw error;
    }
};

/**
 * Get MySQL connection
 */
export const getMySQL = (): Connection => {
    if (!mysqlConnection) {
        throw new Error('MySQL connection not established');
    }
    return mysqlConnection;
};

/**
 * Get MongoDB database
 */
export const getMongoDB = (): Db => {
    if (!mongoDb) {
        throw new Error('MongoDB connection not established');
    }
    return mongoDb;
};

/**
 * Get Redis client
 */
export const getRedis = (): RedisClientType => {
    if (!redisClient) {
        throw new Error('Redis connection not established');
    }
    return redisClient;
};

/**
 * Close all database connections
 */
export const closeDatabases = async (): Promise<void> => {
    try {
        if (mysqlConnection) {
            await mysqlConnection.end();
            logger.info('MySQL connection closed');
        }

        if (mongoDb) {
            await mongoDb.client.close();
            logger.info('MongoDB connection closed');
        }

        if (redisClient) {
            await redisClient.quit();
            logger.info('Redis connection closed');
        }
    } catch (error) {
        logger.error('Error closing database connections:', error);
    }
};
