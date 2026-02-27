import axios from 'axios';
import { Project } from '../models/project';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://samvs17.com/api';

// Configuration axios pour inclure automatiquement le token JWT
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export class ProjectRepository {
    // Récupérer les projets avec authentification JWT
    async fetchProjects(): Promise<Project[]> {
        const response = await axios.get(`${API_BASE_URL}/projects`, {
            headers: getAuthHeaders()
        });
        return (response.data || []).map((projectData: any) =>
            new Project(
                projectData.id,
                projectData.name,
                projectData.minMember,
                projectData.maxMember,
                projectData.organisation,
                projectData.pubUrl
            )
        );
    }

    async createProject(name: string, minMember: number, maxMember: number, organisation: string, pubUrl: string, idGroup?: string): Promise<Project> {
        const response = await axios.post(`${API_BASE_URL}/projects`, {
            name,
            minMember,
            maxMember,
            organisation,
            pubUrl,
            idGroup
        }, {
            headers: getAuthHeaders()
        });

        const projectData = response.data;
        return new Project(
            projectData.id,
            projectData.name,
            projectData.minMember,
            projectData.maxMember,
            projectData.organisation,
            projectData.pubUrl
        );
    }
}

export const projectRepository = new ProjectRepository();
