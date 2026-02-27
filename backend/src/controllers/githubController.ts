import { Request, Response, NextFunction } from 'express';
import { GitHubService } from '../services/githubService';
import { ProjectService } from '../services/projectService';

const githubService = new GitHubService();
const projectService = new ProjectService();

export const validateGitHubUsername = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { username } = req.params;
        
        const isValid = await githubService.validateGitHubUsername(username);
        
        res.json({
            success: true,
            valid: isValid
        });
    } catch (error) {
        next(error);
    }
};

export const addMembersToRepository = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const projectId = parseInt(req.params.projectId, 10);
        const userId = parseInt(req.body.userId, 10);
        const { memberGitHubNames } = req.body;

        const results = await projectService.addMembersToGitHubRepo(projectId, userId, memberGitHubNames);
        
        res.json({
            success: true,
            results: results
        });
    } catch (error) {
        next(error);
    }
};

export const getUserOrganizations = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = parseInt(req.params.userId, 10);
        
        const organizations = await githubService.getUserOrganizations(userId);
        
        res.json({
            success: true,
            organizations: organizations
        });
    } catch (error) {
        next(error);
    }
};

export const getOrganizationInfo = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = parseInt(req.params.userId, 10);
        const { orgName } = req.params;
        
        const orgInfo = await githubService.getOrganizationInfo(userId, orgName);
        
        res.json({
            success: true,
            organization: orgInfo
        });
    } catch (error) {
        next(error);
    }
};