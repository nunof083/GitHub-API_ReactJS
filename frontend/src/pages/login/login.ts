import axios from 'axios';
import { userRepository } from '../../repositories/userRepository';
import { User } from '../../models/user';

interface LoginCredentials {
    userName: string;
    password: string;
}

interface LoginResponse {
    success: boolean;
    user?: User;
    token?: string;
    message?: string;
}

export default async function Login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
        const loginResult = await userRepository.login(credentials.userName, credentials.password);
        return {
            success: true,
            user: loginResult.user,
            token: loginResult.token
        };
    } catch (error) {
        console.error('Error during login:', error);

        // Axios error avec réponse du serveur
        if (axios.isAxiosError(error) && error.response) {
            console.log('Error status:', error.response.status);
            console.log('Error data:', error.response.data);

            // Retourner la réponse d'erreur structurée du backend
            return error.response.data;
        }

        // Erreur réseau (serveur inaccessible)
        return {
            success: false,
            message: "Impossible de contacter le serveur"
        };
    }
}