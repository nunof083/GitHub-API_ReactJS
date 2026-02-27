import { Express } from 'express';
import userRoutes from './userRoutes'
import projectRoutes from './projectRoutes'
import groupRouter from './groupRoutes';
import githubRouter from './githubRoutes';
import { generalRateLimit } from '../middleware/rateLimitMiddleware';

export const setRoutes = (app: Express) => {
    // Endpoint de santé simple (sans rate limiting)
    app.get('/api/health', (req, res) => {
        res.json({
            success: true,
            message: 'Server is running',
            timestamp: new Date().toISOString(),
            env: {
                hasDbHost: !!process.env.DB_HOST,
                hasDbName: !!process.env.DB_NAME,
                hasDbUsername: !!process.env.DB_USERNAME,
                hasDbPassword: !!process.env.DB_PASSWORD,
                hasCryptoKey: !!process.env.CRYPTO_SECRET_KEY,
                hasJwtSecret: !!process.env.JWT_SECRET,
                hasFrontUrl: !!process.env.FRONT_URL
            }
        });
    });

    // Appliquer le rate limiting général à toutes les routes API
    app.use('/api', generalRateLimit);

    app.use('/api/user', userRoutes)
    app.use('/api/projects', projectRoutes)
    app.use('/api/github', githubRouter);
    app.use('/api/groups', groupRouter);
};