import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Project } from "./project";
import { GroupMember } from './groupMember';

@Entity()
export class Group {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    generatedId: string;

    @Column()
    projectId: number;

    @Column({ default: 4 })
    maxMembers: number;

    @Column()
    password: string;

    @ManyToOne(() => Project, project => project.groups)
    @JoinColumn({ name: "projectId" })
    project: Project;

    @OneToMany(() => GroupMember, member => member.group)
    members: GroupMember[];

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

    // Informations du repository GitHub
    @Column({ nullable: true })
    githubRepoName?: string;

    @Column({ nullable: true })
    githubRepoUrl?: string;

    @Column({ nullable: true })
    githubRepoId?: number;
}