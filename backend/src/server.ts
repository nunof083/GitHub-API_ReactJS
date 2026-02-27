import 'reflect-metadata';
import { AppDataSource } from './data-source';
import { User } from './entity/user';
import { Project } from './entity/project';
import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { setRoutes } from './routes/appRoutes';
import { runSeeder } from './seeds/databaseSeeder'

const app = express();

app.use(cors({
    origin: process.env.FRONT_URL, // Your frontend URL
    credentials: true
}));

app.use(express.json());
setRoutes(app);

// Middleware d'erreur centralisé - DOIT être après toutes les routes
app.use(errorHandler);

const PORT = 3000;

AppDataSource.initialize()
    .then(async () => {
        console.log("✅ Database connection established");

        try {
            console.log("🌱 Running database seeds...");
            await runSeeder();
            console.log("✅ Database seeding completed");
        } catch (seedError) {
            console.error("❌ Database seeding failed:", seedError);
        }

        console.log("Loading users from the database...")
        const updatedUsers = await AppDataSource.manager.find(User);
        const updatedProjects = await AppDataSource.manager.find(Project);
        console.log("Loaded users: ", updatedUsers);
        console.log("Loaded projects: ", updatedProjects);

        console.log("Here you can setup and run express / fastify / any other framework.")
        
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    })
    .catch(error => {
        console.error("❌ Database initialization failed:", error);
    });