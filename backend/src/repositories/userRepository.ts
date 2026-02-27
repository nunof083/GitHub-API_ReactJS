import { AppDataSource } from '../data-source';
import { User } from '../entity/user';
import bcrypt from 'bcrypt';
import { CryptoService } from '../services/cryptoService';

export class UserRepository {
    private userRepository = AppDataSource.getRepository(User);

    async getUser() {
        return await this.userRepository.find({
            select: {
                id: true,
                userName: true,
                password: true,
                token: true
            }
        });
    }

    async getUserById(id: number): Promise<User | null> {
        const user = await this.userRepository.findOne({
            where: { id },
            select: {
                id: true,
                userName: true,
                token: true
            }
        });

        if (user && user.token) {
            // Décrypter le token avant de le retourner
            user.token = CryptoService.decrypt(user.token);
        }

        return user;
    }

    async authenticateUser(userName: string, password: string): Promise<User | null> {
        try {
            console.log(`🔐 Authenticating user: ${userName}`);
            
            const user = await this.userRepository.findOne({
                where: {
                    userName: userName,
                },
                select: {
                    id: true,
                    userName: true,
                    password: true,
                    token: true
                }
            });

            if (!user) {
                console.log(`❌ User not found: ${userName}`);
                return null;
            }

            console.log(`✅ User found: ${user.userName} (ID: ${user.id})`);

            const isPasswordValid = await bcrypt.compare(password, user.password);

            if (!isPasswordValid) {
                console.log(`❌ Invalid password for user: ${userName}`);
                return null;
            }
            
            console.log(`✅ Password valid for user: ${userName}`);
            
            // Décrypter le token avant de le retourner
            let decryptedToken = '';
            if (user.token) {
                try {
                    decryptedToken = CryptoService.decrypt(user.token);
                    console.log(`✅ Token decrypted successfully for user: ${userName}`);
                } catch (decryptError) {
                    console.error(`❌ Error decrypting token for user ${userName}:`, decryptError);
                    decryptedToken = '';
                }
            } else {
                console.log(`⚠️ No token found for user: ${userName}`);
            }
            
            return {
                id: user.id,
                userName: user.userName,
                password: '',
                token: decryptedToken,
                projects: []
            } as User;
            
        } catch (error) {
            console.error(`💥 Error in authenticateUser for ${userName}:`, error);
            throw error;
        }
    }

    // Nouvelle méthode pour mettre à jour le token GitHub
    async updateGitHubToken(userId: number, token: string): Promise<void> {
        const encryptedToken = CryptoService.encrypt(token);
        await this.userRepository.update(userId, { token: encryptedToken });
    }
}