import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/userService';
import jwt from 'jsonwebtoken';

// Instantiate the service (can be injected in tests)
const userService = new UserService();

export const verifyUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { userName, password } = req.body;

        const user = await userService.authenticate(userName, password);

        // Générer le token JWT avec vérification
        const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key';
        const token = jwt.sign(
            { userId: user.id, userName: user.userName },
            jwtSecret,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            user,
            token
        });
    } catch (error) {
        next(error); // Délègue au middleware d'erreur centralisé
    }
}