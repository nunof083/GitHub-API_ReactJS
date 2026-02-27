import { ServiceError } from '../errors/serviceError';
import { UserRepository } from '../repositories/userRepository';
import { Octokit } from '@octokit/core';

export class GitHubService {
    private userRepo: UserRepository;

    constructor(userRepo?: UserRepository) {
        this.userRepo = userRepo ?? new UserRepository();
    }

    private async getOctokitForUser(userId: number): Promise<any> {
        const user = await this.userRepo.getUserById(userId);
        if (!user) {
            throw new ServiceError('User not found', 404);
        }
        if (!user.token) {
            throw new ServiceError('GitHub token not found for user', 404);
        }

        return new Octokit({ auth: user.token });
    }

    async createRepository(userId: number, repoName: string, description?: string, isPrivate: boolean = true) {
        try {
            const octokit = await this.getOctokitForUser(userId);

            const response = await octokit.request('POST /user/repos', {
                name: repoName,
                description: description || `Repository for project: ${repoName}`,
                private: isPrivate,
                auto_init: true,
            });

            return {
                id: response.data.id,
                name: response.data.name,
                fullName: response.data.full_name,
                htmlUrl: response.data.html_url,
                cloneUrl: response.data.clone_url,
                sshUrl: response.data.ssh_url,
                defaultBranch: response.data.default_branch,
            };
        } catch (error: any) {
            if (error.status === 422 && error.response?.data?.errors?.[0]?.message?.includes('already exists')) {
                throw new ServiceError(`Repository '${repoName}' already exists`, 409);
            }
            throw new ServiceError(`GitHub API Error: ${error.message}`, error.status || 500);
        }
    }

    async addCollaborator(
        userId: number,
        repoName: string,
        username: string,
        permission: 'read' | 'write' | 'admin' = 'write',
        owner?: string
    ) {
        try {
            const octokit = await this.getOctokitForUser(userId);
            const user = await this.userRepo.getUserById(userId);

            if (!user) {
                throw new ServiceError('User not found', 404);
            }

            const repoOwner = owner || user.userName;

            await octokit.request('PUT /repos/{owner}/{repo}/collaborators/{username}', {
                owner: repoOwner,
                repo: repoName,
                username: username,
                permission: permission,
            });

            return { success: true, message: `${username} added as collaborator to ${repoOwner}/${repoName}` };
        } catch (error: any) {
            throw new ServiceError(`Failed to add collaborator: ${error.message}`, error.status || 500);
        }
    }

    async validateGitHubUsername(username: string): Promise<boolean> {
        try {
            const octokit = new Octokit();
            const response = await octokit.request('GET /users/{username}', { username });
            return response.status === 200;
        } catch (error: any) {
            return error.status !== 404;
        }
    }

    async getUserOrganizations(userId: number) {
        try {
            const octokit = await this.getOctokitForUser(userId);

            const response = await octokit.request('GET /user/orgs', { per_page: 100 });

            return response.data.map((org: any) => ({
                id: org.id,
                login: org.login,
                name: org.login,
                description: org.description,
                avatarUrl: org.avatar_url,
                htmlUrl: org.url,
                type: 'Organization',
            }));
        } catch (error: any) {
            throw new ServiceError(`Failed to get organizations: ${error.message}`, error.status || 500);
        }
    }

    async getOrganizationInfo(userId: number, orgName: string) {
        try {
            const octokit = await this.getOctokitForUser(userId);

            const response = await octokit.request('GET /orgs/{org}', { org: orgName });

            return {
                id: response.data.id,
                login: response.data.login,
                name: response.data.login,
                description: response.data.description,
                avatarUrl: response.data.avatar_url,
                htmlUrl: response.data.url,
                publicRepos: response.data.public_repos || 0,
                followers: response.data.followers || 0,
                following: response.data.following || 0,
                createdAt: response.data.created_at,
                updatedAt: response.data.updated_at,
            };
        } catch (error: any) {
            if (error.status === 404) {
                throw new ServiceError(`Organization '${orgName}' not found`, 404);
            }
            throw new ServiceError(`Failed to get organization info: ${error.message}`, error.status || 500);
        }
    }

    async createRepositoryInOrg(userId: number, orgName: string, repoName: string, description?: string, isPrivate: boolean = true) {
        try {
            const octokit = await this.getOctokitForUser(userId);

            const response = await octokit.request('POST /orgs/{org}/repos', {
                org: orgName,
                name: repoName,
                description: description || `Repository for project: ${repoName}`,
                private: isPrivate,
                auto_init: true,
            });

            return {
                id: response.data.id,
                name: response.data.name,
                fullName: response.data.full_name,
                htmlUrl: response.data.html_url,
                cloneUrl: response.data.clone_url,
                sshUrl: response.data.ssh_url,
                defaultBranch: response.data.default_branch,
            };
        } catch (error: any) {
            if (error.status === 422 && error.response?.data?.errors?.[0]?.message?.includes('already exists')) {
                throw new ServiceError(`Repository '${repoName}' already exists in organization '${orgName}'`, 409);
            }
            throw new ServiceError(`GitHub API Error: ${error.message}`, error.status || 500);
        }
    }
}