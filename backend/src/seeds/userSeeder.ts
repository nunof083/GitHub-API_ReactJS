import { User } from "../entity/user"
import { AppDataSource } from "../data-source"
import bcrypt from 'bcrypt';
import { CryptoService } from '../services/cryptoService';

export async function seedUsers() {
    try {
        console.log("🌱 Starting user seeding...");
        
        // Vérifier la connexion à la base de données
        if (!AppDataSource.isInitialized) {
            console.error("❌ Database not initialized");
            throw new Error("Database connection not initialized");
        }
        
        const userRepository = AppDataSource.getRepository(User);
        console.log("✅ User repository obtained");

        // Ajouter user ici pour mettre un Enseignant dans la db
        // Effacer juste après avoir seed la db
        const users = [
            { userName: '', password: '', token: '' }
        ];
        console.log(`📋 Users to seed: ${users.length}`);

        const createdUsers = [];
        for (const userData of users) {
            console.log(`\n🔍 Processing user: ${userData.userName}`);
            
            try {
                // Vérifier si l'utilisateur existe déjà
                console.log(`🔎 Checking if user ${userData.userName} exists...`);
                const existingUser = await userRepository.findOneBy({ userName: userData.userName });
                
                if (!existingUser) {
                    console.log(`✨ User ${userData.userName} doesn't exist, creating...`);
                    
                    const saltRounds = 10;
                    console.log(`🔐 Hashing password with ${saltRounds} salt rounds...`);
                    const hashedPass = await bcrypt.hash(userData.password, saltRounds);
                    const encryptedToken = CryptoService.encrypt(userData.token);
                    console.log(`✅ Password hashed and token encrypted successfully`);

                    const userToCreate = {
                        userName: userData.userName,
                        password: hashedPass,
                        token: encryptedToken
                    };
                    
                    console.log(`📝 Creating user entity...`);
                    const user = userRepository.create(userToCreate);
                    console.log(`💾 Saving user to database...`);
                    const savedUser = await userRepository.save(user);
                    
                    createdUsers.push(savedUser);
                    console.log(`✅ Created user: ${savedUser.userName} with ID: ${savedUser.id}`);
                } else {
                    createdUsers.push(existingUser);
                    console.log(`ℹ️ User already exists: ${existingUser.userName} with ID: ${existingUser.id}`);
                }
            } catch (userError) {
                console.error(`❌ Error processing user ${userData.userName}:`, userError);
                throw userError;
            }
        }
        
        console.log(`\n🎉 User seeding completed successfully!`);
        console.log(`📊 Total users processed: ${createdUsers.length}`);
        
        // Vérifier que les utilisateurs sont bien en base
        console.log(`\n🔍 Verifying users in database...`);
        const allUsers = await userRepository.find();
        console.log(`📋 Total users in database: ${allUsers.length}`);
        allUsers.forEach(user => {
            console.log(`   - ${user.userName} (ID: ${user.id})`);
        });
        
        return createdUsers;
        
    } catch (error: any) {
        console.error("💥 Fatal error in seedUsers:", error);
        console.error("Stack trace:", error.stack);
        throw error;
    }
}
