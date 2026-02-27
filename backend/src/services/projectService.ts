import { ProjectRepository } from '../repositories/projectRepository';
import { ServiceError } from '../errors/serviceError';
import { GitHubService } from './githubService';
import { randomBytes } from 'crypto';

export class ProjectService {
    private projectRepo: ProjectRepository;
    private githubService: GitHubService;

    constructor(projectRepo?: ProjectRepository, githubService?: GitHubService) {
        this.projectRepo = projectRepo ?? new ProjectRepository();
        this.githubService = githubService ?? new GitHubService();
    }

    async getAllProjects() {
        return await this.projectRepo.AllProjects();
    }

    async getAllProjectsByUser(userId: number) {
        if (isNaN(userId)) {
            throw new ServiceError('Invalid user ID', 400);
        }

        return await this.projectRepo.AllProjectsByUser(userId);
    }

    /**
     * Génère un token unique pour l'URL publique du projet
     */
    private generateUniqueToken(): string {
        return randomBytes(16).toString('hex');
    }

    async createProject(name: string, minMember: number, maxMember: number, organisation: string, pubUrl: string, idGroup: string, userId?: number) {
        if (!name?.trim()) {
            throw new ServiceError('Project name is required', 400);
        }

        if (!idGroup?.trim()) {
            throw new ServiceError('Group ID is required', 400);
        }

        if (minMember <= 0 || maxMember <= 0) {
            throw new ServiceError('Member counts must be positive numbers', 400);
        }

        if (minMember > maxMember) {
            throw new ServiceError('Minimum members cannot be greater than maximum members', 400);
        }

        if (!userId) {
            throw new ServiceError('userId is required', 400);
        }

        // Vérifier si un projet avec ce nom existe déjà pour cet utilisateur
        const projectExists = await this.projectRepo.CheckProjectNameExists(name, userId);
        if (projectExists) {
            throw new ServiceError('Un projet avec ce nom existe déjà pour cet utilisateur', 409);
        }

        // Vérifier si l'organisation GitHub est déjà utilisée par un autre projet
        const organisationExists = await this.projectRepo.CheckOrganisationExists(organisation);
        if (organisationExists) {
            throw new ServiceError(`L'organisation GitHub "${organisation}" est déjà utilisée par un autre projet`, 409);
        }

        // Générer un token unique pour l'URL publique (seulement le token, pas l'URL complète)
        const projectToken = this.generateUniqueToken();

        // Créer le projet en base avec seulement le token
        const project = await this.projectRepo.CreateProject(name, minMember, maxMember, organisation, projectToken, idGroup, userId);

        console.log(`✅ Project created: ${(project as any).name} (ID: ${(project as any).id}) - Token: ${projectToken}`);

        return project;
    }

    async getProjectById(id: number) {
        if (isNaN(id)) {
            throw new ServiceError('Invalid project ID', 400);
        }

        const project = await this.projectRepo.GetProjectById(id);
        if (!project) {
            throw new ServiceError('Project not found', 404);
        }

        return project;
    }

    async getProjectByPublicUrl(publicUrl: string) {
        if (!publicUrl?.trim()) {
            throw new ServiceError('Public URL is required', 400);
        }

        const project = await this.projectRepo.GetProjectByPublicUrl(publicUrl);
        if (!project) {
            throw new ServiceError('Project not found', 404);
        }

        return project;
    }

    async addMembersToGitHubRepo(projectId: number, userId: number, memberGitHubNames: string[]) {
        const project = await this.getProjectById(projectId);
        const repoName = `${project.name.toLowerCase().replace(/\s+/g, '-')}-${projectId}`;

        const results = [];
        for (const githubName of memberGitHubNames) {
            try {
                // Valider que l'utilisateur GitHub existe
                const isValid = await this.githubService.validateGitHubUsername(githubName);
                if (!isValid) {
                    results.push({ 
                        username: githubName, 
                        success: false, 
                        error: 'GitHub username not found' 
                    });
                    continue;
                }

                // Déterminer le propriétaire du repo : soit l'organisation du projet, soit le nom d'utilisateur du créateur
                const ownerToUse = (project.organisation && project.organisation !== 'personal')
                    ? project.organisation
                    : project.user?.userName;

                await this.githubService.addCollaborator(userId, repoName, githubName, 'write', ownerToUse);
                results.push({ 
                    username: githubName, 
                    success: true, 
                    message: 'Added as collaborator' 
                });
            } catch (error: any) {
                results.push({ 
                    username: githubName, 
                    success: false, 
                    error: error.message 
                });
            }
        }

        return results;
    }
}