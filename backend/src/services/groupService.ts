import { GroupRepository } from '../repositories/groupRepository';
import { ProjectRepository } from '../repositories/projectRepository';
import { ServiceError } from '../errors/serviceError';
import { GitHubService } from './githubService';
import { CryptoService } from './cryptoService';

export interface MemberData {
    firstName: string;
    lastName: string;
    email: string;
    githubName: string;
    groupPassword?: string;
}

export class GroupService {
    private groupRepo: GroupRepository;
    private projectRepo: ProjectRepository;
    private githubService: GitHubService;

    constructor(groupRepo?: GroupRepository, projectRepo?: ProjectRepository, githubService?: GitHubService) {
        this.groupRepo = groupRepo ?? new GroupRepository();
        this.projectRepo = projectRepo ?? new ProjectRepository();
        this.githubService = githubService ?? new GitHubService();
    }

    private async validateMemberData(memberData: MemberData): Promise<void> {
        if (!memberData.firstName || !memberData.lastName || !memberData.email || !memberData.githubName) {
            throw new ServiceError('All member fields are required (firstName, lastName, email, githubName)', 400);
        }

        const emailRegex = /^[a-zA-Z]{2}\d{6}@student\.helha\.be$/;
        if (!emailRegex.test(memberData.email)) {
            throw new ServiceError('Email must be in format: la123456@student.helha.be', 400);
        }

        // Valider que le nom GitHub existe
        const isValidGitHub = await this.githubService.validateGitHubUsername(memberData.githubName);
        if (!isValidGitHub) {
            throw new ServiceError(`GitHub username '${memberData.githubName}' not found`, 400);
        }
    }

    private async checkUserNotInProject(projectId: number, memberData: MemberData): Promise<void> {
        const existingGroups = await this.groupRepo.getProjectGroups(projectId);

        for (const group of existingGroups) {
            for (const member of group.members) {
                // Vérifier l'email
                if (member.email === memberData.email) {
                    throw new ServiceError('Cet email est déjà utilisé dans un groupe de ce projet', 400);
                }

                // Vérifier le pseudo GitHub
                if (member.githubName === memberData.githubName) {
                    throw new ServiceError('Ce pseudo GitHub est déjà utilisé dans un groupe de ce projet', 400);
                }

                // Vérifier le prénom et nom (combinaison exacte)
                if (member.firstName === memberData.firstName && member.lastName === memberData.lastName) {
                    throw new ServiceError('Cette combinaison prénom/nom est déjà utilisée dans un groupe de ce projet', 400);
                }
            }
        }
    }

    async createGroup(projectId: number, memberData: MemberData) {
        if (isNaN(projectId)) {
            throw new ServiceError('Invalid project ID', 400);
        }

        if (!memberData) {
            throw new ServiceError('Member data is required', 400);
        }

        // Valider le mot de passe du groupe
        if (!memberData.groupPassword || memberData.groupPassword.trim().length < 4) {
            throw new ServiceError('Group password is required and must be at least 4 characters long', 400);
        }

        await this.validateMemberData(memberData);

        // Vérifier que le projet existe
        const project = await this.projectRepo.GetProjectById(projectId);
        if (!project) {
            throw new ServiceError('Project not found', 404);
        }

        // Vérifier que l'utilisateur n'est pas déjà dans un groupe
        await this.checkUserNotInProject(projectId, memberData);

        // Hasher le mot de passe
        const hashedPassword = await CryptoService.hashPassword(memberData.groupPassword);

        // Créer le groupe avec le mot de passe hashé et ajouter le membre
        const newGroup = await this.groupRepo.createGroup(projectId, project.maxMember, hashedPassword);
        await this.groupRepo.addMemberToGroup(newGroup.id, memberData);

        // Créer le repository GitHub pour ce groupe
        try {
            // Générer un nom de repository basé uniquement sur le nom du groupe avec première lettre majuscule (ex: Groupe-001)
            const repoName = newGroup.name.charAt(0).toUpperCase() + newGroup.name.slice(1).toLowerCase().replace(/\s+/g, '-');
            let githubRepo;

            // Récupérer l'utilisateur qui a créé le projet pour utiliser son token GitHub
            const projectCreator = await this.projectRepo.GetProjectById(projectId);
            if (!projectCreator?.user?.id) {
                throw new Error('Project creator not found');
            }

            // Si une organisation est sélectionnée (et différente de "personal")
            if (project.organisation && project.organisation !== 'personal') {
                githubRepo = await this.githubService.createRepositoryInOrg(
                    projectCreator.user.id,
                    project.organisation,
                    repoName,
                    `Repository for ${newGroup.name} in project: ${project.name}`,
                    true // Changé de false à true pour repository privé
                );
                console.log(`✅ GitHub repository created in organization ${project.organisation}: ${githubRepo.htmlUrl}`);
            } else {
                // Créer dans le compte personnel
                githubRepo = await this.githubService.createRepository(
                    projectCreator.user.id,
                    repoName,
                    `Repository for ${newGroup.name} in project: ${project.name}`,
                    true // Changé de false à true pour repository privé
                );
                console.log(`✅ GitHub repository created in personal account: ${githubRepo.htmlUrl}`);
            }

            // TODO: Stocker les informations du repository dans le groupe (besoin de mettre à jour le modèle)
            console.log(`📦 Group ${newGroup.id} linked to repository: ${githubRepo.htmlUrl}`);
            
            // Mettre à jour le groupe avec les informations du repository
            await this.groupRepo.updateGroupGitHubInfo(newGroup.id, {
                githubRepoName: githubRepo.name,
                githubRepoUrl: githubRepo.htmlUrl,
                githubRepoId: githubRepo.id
            });
            
            // Ajouter le membre créateur du groupe comme collaborateur au repository
            try {
                const ownerToUse = (project.organisation && project.organisation !== 'personal')
                    ? project.organisation
                    : projectCreator.user?.userName;
                
                await this.githubService.addCollaborator(
                    projectCreator.user.id,
                    githubRepo.name,
                    memberData.githubName,
                    'write',
                    ownerToUse
                );
                console.log(`✅ Member ${memberData.githubName} invited to repository ${githubRepo.htmlUrl}`);
            } catch (inviteError) {
                console.error('❌ Failed to invite member to repository:', inviteError);
            }
            
        } catch (githubError) {
            console.error('❌ Failed to create GitHub repository for group:', githubError);
            // Le groupe est créé même si GitHub échoue
        }

        // Récupérer le groupe complet
        return await this.groupRepo.getGroupById(newGroup.id);
    }

    async joinGroup(projectId: number, groupId: number, memberData: MemberData) {
        if (isNaN(projectId) || isNaN(groupId)) {
            throw new ServiceError('Invalid project or group ID', 400);
        }

        // Valider le mot de passe du groupe
        if (!memberData.groupPassword || memberData.groupPassword.trim().length === 0) {
            throw new ServiceError('Group password is required', 400);
        }

        await this.validateMemberData(memberData);

        // Vérifier que l'utilisateur n'est pas déjà dans un groupe du projet
        await this.checkUserNotInProject(projectId, memberData);

        // Récupérer le groupe pour vérifier le mot de passe
        const group = await this.groupRepo.getGroupById(groupId);
        if (!group) {
            throw new ServiceError('Group not found', 404);
        }

        // Vérifier le mot de passe du groupe
        const isPasswordValid = await CryptoService.verifyPassword(memberData.groupPassword, group.password);
        if (!isPasswordValid) {
            throw new ServiceError('Invalid group password', 401);
        }

        try {
            await this.groupRepo.addMemberToGroup(groupId, memberData);

            // Ajouter le nouveau membre comme collaborateur au repository GitHub
            try {
                // Récupérer les informations du groupe et du projet
                const group = await this.groupRepo.getGroupById(groupId);
                const project = await this.projectRepo.GetProjectById(projectId);

                if (group && group.githubRepoName && project?.user?.id) {
                    const ownerToUse = (project.organisation && project.organisation !== 'personal')
                        ? project.organisation
                        : project.user?.userName;

                    await this.githubService.addCollaborator(
                        project.user.id,
                        group.githubRepoName,
                        memberData.githubName,
                        'write',
                        ownerToUse
                    );
                    console.log(`✅ Member ${memberData.githubName} invited to repository ${group.githubRepoUrl}`);
                }
            } catch (githubError) {
                console.error('❌ Failed to invite member to repository:', githubError);
                // On continue même si l'invitation GitHub échoue
            }

            return { success: true, message: 'Successfully joined group' };
        } catch (error: any) {
            if (error.message.includes('Group is full') || 
                error.message.includes('already in a group') || 
                error.message.includes('Group not found')) {
                throw new ServiceError(error.message, 400);
            }
            throw error;
        }
    }

    async getProjectGroupsByPublicUrl(publicToken: string) {
        if (!publicToken?.trim()) {
            throw new ServiceError('Public token is required', 400);
        }

        // Chercher le projet directement par le token (pas besoin de reconstruire l'URL)
        const project = await this.projectRepo.GetProjectByPublicUrl(publicToken);
        if (!project) {
            throw new ServiceError('Project not found', 404);
        }

        const groups = await this.groupRepo.getProjectGroups(project.id);

        return {
            groups: groups,
            project: {
                id: project.id,
                name: project.name,
                minMember: project.minMember,
                maxMember: project.maxMember,
                organisation: project.organisation,
                pubUrl: project.pubUrl // Le token sera utilisé côté frontend pour construire l'URL complète
            }
        };
    }
}