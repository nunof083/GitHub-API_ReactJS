import { AppDataSource } from '../data-source';
import { Group } from '../entity/group';
import { GroupMember } from '../entity/groupMember';
import { ProjectRepository } from './projectRepository';

export class GroupRepository {
    private groupRepository = AppDataSource.getRepository(Group);
    private memberRepository = AppDataSource.getRepository(GroupMember);
    private projectRepository = new ProjectRepository();

    async getProjectGroups(projectId: number) {
        try {
            return await this.groupRepository.find({
                where: { projectId },
                relations: ['members'],
                order: { createdAt: 'ASC' }
            });
        } catch (error) {
            throw new Error('Failed to fetch project groups: ' + error);
        }
    }

    async createGroup(projectId: number, maxMembers: number = 4, hashedPassword: string) {
        try {
            // Récupérer le projet pour obtenir le template d'ID
            const project = await this.projectRepository.GetProjectById(projectId);

            // Compter les groupes existants pour ce projet spécifique
            const existingGroupsCount = await this.groupRepository.count({
                where: { projectId }
            });

            // Le nouveau groupe aura le numéro suivant (comptage spécifique au projet)
            const newCounter = existingGroupsCount + 1;
            const generatedId = this.generateGroupId(project.idGroup, newCounter);

            const newGroup = this.groupRepository.create({
                name: generatedId, // Utiliser l'ID généré comme nom
                generatedId: generatedId,
                projectId: projectId,
                maxMembers: maxMembers,
                password: hashedPassword
            });
            
            return await this.groupRepository.save(newGroup);
        } catch (error) {
            throw new Error('Failed to create group: ' + error);
        }
    }

    private generateGroupId(template: string, counter: number): string {
        // Compter le nombre de "#" dans le template
        const hashCount = (template.match(/#/g) || []).length;

        // Générer le numéro avec le bon nombre de zéros
        const paddedNumber = counter.toString().padStart(hashCount, '0');

        // Remplacer la séquence de "#" par le numéro généré
        const hashSequence = '#'.repeat(hashCount);
        return template.replace(hashSequence, paddedNumber);
    }


    async addMemberToGroup(groupId: number, memberData: {
        firstName: string;
        lastName: string;
        email: string;
        githubName: string;
    }) {
        try {
            // Vérifier si le groupe existe et n'est pas plein
            const group = await this.groupRepository.findOne({
                where: { id: groupId },
                relations: ['members']
            });

            if (!group) {
                throw new Error('Group not found');
            }

            if (group.members.length >= group.maxMembers) {
                throw new Error('Group is full');
            }

            // Vérifier si l'utilisateur n'est pas déjà dans un groupe du même projet
            const existingMember = await this.memberRepository
                .createQueryBuilder('member')
                .innerJoin('member.group', 'group')
                .where('group.projectId = :projectId', { projectId: group.projectId })
                .andWhere('member.email = :email', { email: memberData.email })
                .getOne();

            if (existingMember) {
                throw new Error('User already in a group for this project');
            }

            const newMember = this.memberRepository.create({
                ...memberData,
                groupId: groupId
            });

            return await this.memberRepository.save(newMember);
        } catch (error: any) {
            throw new Error('Failed to add member to group: ' + error.message);
        }
    }

    async getGroupById(groupId: number) {
        try {
            return await this.groupRepository.findOne({
                where: { id: groupId },
                relations: ['members', 'project']
            });
        } catch (error) {
            throw new Error('Failed to find group: ' + error);
        }
    }

    async deleteGroup(groupId: number) {
        try {
            const result = await this.groupRepository.delete(groupId);
            return result.affected !== 0;
        } catch (error) {
            throw new Error('Failed to delete group: ' + error);
        }
    }

    async removeMemberFromGroup(memberId: number) {
        try {
            const result = await this.memberRepository.delete(memberId);
            return result.affected !== 0;
        } catch (error) {
            throw new Error('Failed to remove member: ' + error);
        }
    }

    async updateGroupGitHubInfo(groupId: number, githubInfo: {
        githubRepoName: string;
        githubRepoUrl: string;
        githubRepoId: number;
    }) {
        try {
            await this.groupRepository.update(groupId, {
                githubRepoName: githubInfo.githubRepoName,
                githubRepoUrl: githubInfo.githubRepoUrl,
                githubRepoId: githubInfo.githubRepoId
            });
            return true;
        } catch (error) {
            throw new Error('Failed to update group GitHub info: ' + error);
        }
    }
}