import { GroupMember } from './groupMember';

export class Group {
    constructor(
        public id: string,
        public name: string,
        public projectId: string,
        public members: GroupMember[],
        public maxMembers: number
    ) {}

    get displayName(): string {
        return this.name; // Utiliser le vrai nom qui vient de la base de données
    }

    get isFull(): boolean {
        return this.members.length >= this.maxMembers;
    }

    get availableSpots(): number {
        return this.maxMembers - this.members.length;
    }
}