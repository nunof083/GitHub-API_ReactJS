import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { Request } from 'express';

// Rate limit pour le login - 5 tentatives, ban 15 min, vérification par IP
export const loginRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 tentatives par IP
    message: {
        error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.',
        code: 'RATE_LIMIT_LOGIN'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // Ne compte que les échecs de login
    keyGenerator: (req: Request) => ipKeyGenerator(req.ip || 'unknown') // Passer req.ip à la fonction
});

// Rate limit pour création/adhésion de groupes - 3 tentatives, ban 1h, vérification par email
export const groupActionRateLimit = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 heure
    max: 3, // 3 tentatives par email
    message: {
        error: 'Trop de tentatives de création/adhésion de groupe avec cet email. Réessayez dans 1 heure.',
        code: 'RATE_LIMIT_GROUP_ACTION'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request) => {
        // Vérification par email - gérer les différentes structures de données
        let email: string | undefined;

        // Pour CreateGroup: req.body.memberData.email
        if (req.body?.memberData?.email) {
            email = req.body.memberData.email;
        }
        // Pour JoinGroup: req.body.email
        else if (req.body?.email) {
            email = req.body.email;
        }

        if (email && typeof email === 'string') {
            return `email:${email.toLowerCase()}`;
        }

        // Fallback sur IP avec le générateur officiel
        return `ip:${ipKeyGenerator(req.ip || 'unknown')}`;
    },
    skip: (req: Request) => {
        // Skip si pas d'email valide
        const email = req.body?.memberData?.email || req.body?.email;
        return !email || typeof email !== 'string';
    }
});

// Rate limit général - 100 requêtes max, ban 15 min, vérification par IP
export const generalRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requêtes par IP
    message: {
        error: 'Trop de requêtes. Réessayez dans 15 minutes.',
        code: 'RATE_LIMIT_GENERAL'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request) => ipKeyGenerator(req.ip || 'unknown') // Passer req.ip à la fonction
});

// Rate limit spécifique pour les routes d'authentification (plus stricte)
export const authRouteRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 requêtes auth par IP (incluant refresh token, etc.)
    message: {
        error: 'Trop de requêtes d\'authentification. Réessayez dans 15 minutes.',
        code: 'RATE_LIMIT_AUTH'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request) => ipKeyGenerator(req.ip || 'unknown') // Passer req.ip à la fonction
});