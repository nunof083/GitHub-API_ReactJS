import { Router } from 'express';
import { validateGitHubUsername, addMembersToRepository, getUserOrganizations, getOrganizationInfo } from '../controllers/githubController';

const githubRouter = Router();

// Validation d'username GitHub
githubRouter.get('/validate/:username', validateGitHubUsername);

// Gestion des collaborateurs
githubRouter.post('/projects/:projectId/add-members', addMembersToRepository);

// Organisations
githubRouter.get('/user/:userId/organizations', getUserOrganizations);
githubRouter.get('/user/:userId/organization/:orgName', getOrganizationInfo);

export default githubRouter;