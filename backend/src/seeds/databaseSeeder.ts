import { AppDataSource } from "../data-source"
import { User } from "../entity/user"
import { seedUsers } from "./userSeeder"

export async function runSeeder() {
    try {
        console.log("Starting database seeding...");

        const users = await seedUsers();
        
        console.log("Database seeding completed successfully!");
        console.log(`Created/found ${users.length} users`);

        return { users };
    } catch (error) {
        console.error("Error during seeding:", error);
        throw error;
    }
}