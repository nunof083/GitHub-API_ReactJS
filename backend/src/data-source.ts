import "reflect-metadata"
import { DataSource } from "typeorm"
import { User } from "./entity/user"
import { Project } from "./entity/project"
import { Group } from "./entity/group"
import { GroupMember } from "./entity/groupMember"
import * as dotenv from "dotenv";

dotenv.config({ path: './src/creds.env' });

console.log(process.env.DB_NAME);

export const AppDataSource = new DataSource({
    type: "mysql",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306"),
    username: process.env.DB_USERNAME || "user",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "database",
    synchronize: true,
    logging: true,
    entities: [User, Project, Group, GroupMember],
    migrations: [],
    subscribers: [],

    connectorPackage: "mysql2"
})