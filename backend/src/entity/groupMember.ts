import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Group } from './group';

@Entity()
export class GroupMember {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    firstName: string;

    @Column()
    lastName: string;

    @Column()
    email: string; // Format: la123456@student.helha.be

    @Column()
    githubName: string;

    @Column()
    groupId: number;

    @ManyToOne(() => Group, group => group.members)
    @JoinColumn({ name: "groupId" })
    group: Group;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    joinedAt: Date;
}