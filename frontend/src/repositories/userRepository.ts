import axios from 'axios';
import { User } from '../models/user';
import { Organization, GitHubOrganization } from '../models/organization';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://samvs17.com/api';

interface LoginResponse {
    success: boolean;
    user: any;
    token: string;
}

export class UserRepository {
    async login(userName: string, password: string): Promise<{ user: User; token: string }> {
        const response = await axios.post(`${API_BASE_URL}/user/login`, {
            userName,
            password
        });

        const loginData: LoginResponse = response.data;

        if (!loginData.success || !loginData.token) {
            throw new Error('Authentication failed');
        }

        const user = new User(
            String(loginData.user.id),
            loginData.user.userName,
            loginData.user.token || loginData.token
        );

        return {
            user,
            token: loginData.token
        };
    }

    async fetchUserOrganizations(userId: string | number): Promise<Organization[]> {
        const response = await axios.get(`${API_BASE_URL}/github/user/${userId}/organizations`);
        const githubOrgs = response.data.organizations || [];
        return githubOrgs.map((org: GitHubOrganization) => Organization.fromGitHubOrg(org));
    }

    async getOrganizationInfo(userId: string | number, orgName: string): Promise<Organization> {
        const response = await axios.get(`${API_BASE_URL}/github/user/${userId}/organization/${orgName}`);
        return Organization.fromGitHubOrg(response.data.organization);
    }
}

export const userRepository = new UserRepository();
