import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import { Project } from "./project"

@Entity()
export class User {

    @PrimaryGeneratedColumn()
    id: number

    @Column()
    userName: string

    @Column()
    password: string

    @Column()
    token: string

    @OneToMany(() => Project, project => project.user)
    projects: Project[];
}
