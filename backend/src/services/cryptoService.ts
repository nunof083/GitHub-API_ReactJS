import * as crypto from 'crypto';

export class CryptoService {
    private static readonly ALGORITHM = 'aes-256-cbc';
    private static readonly SECRET_KEY = process.env.CRYPTO_SECRET_KEY || 'your-secret-key-32-characters!!';
    
    private static getKeyBuffer(): Buffer {
        // Si la clé fait 64 caractères, c'est probablement de l'hexadécimal
        if (this.SECRET_KEY.length === 64) {
            return Buffer.from(this.SECRET_KEY, 'hex');
        }
        // Sinon, traiter comme string UTF-8 et s'assurer qu'elle fait 32 bytes
        const keyBuffer = Buffer.from(this.SECRET_KEY, 'utf8');
        if (keyBuffer.length !== 32) {
            throw new Error(`Invalid key length: expected 32 bytes, got ${keyBuffer.length}`);
        }
        return keyBuffer;
    }
    
    static encrypt(text: string): string {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(this.ALGORITHM, this.getKeyBuffer(), iv);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return iv.toString('hex') + ':' + encrypted;
    }
    
    static decrypt(encryptedText: string): string {
        const [ivHex, encrypted] = encryptedText.split(':');
        const iv = Buffer.from(ivHex, 'hex');
        const decipher = crypto.createDecipheriv(this.ALGORITHM, this.getKeyBuffer(), iv);
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }

    static async hashPassword(password: string): Promise<string> {
        const bcrypt = await import('bcrypt');
        return bcrypt.hash(password, 12);
    }

    static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
        const bcrypt = await import('bcrypt');
        return bcrypt.compare(password, hashedPassword);
    }
}