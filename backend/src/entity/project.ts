import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from "typeorm"
import { Group } from "./group"
import { User } from "./user"

@Entity()
export class Project{
    
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    name: string

    @Column()
    minMember: number

    @Column()
    maxMember: number

    @Column()
    organisation: string

    @Column()
    pubUrl: string

    @Column()
    idGroup: string

    @Column({ default: 0 })
    groupCounter: number

    @OneToMany(() => Group, group => group.project)
    groups: Group[];

    @ManyToOne(() => User, user => user.projects, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: User
}