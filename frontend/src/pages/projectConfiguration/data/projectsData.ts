import axios from 'axios';
import { projectRepository } from '../../../repositories/projectRepository';
import { Project } from '../../../models/project';

export async function fetchProjects(): Promise<Project[]> {
    try {
        // Si aucun utilisateur n'est connecté, ne pas appeler le backend (évite 400)
        const stored = localStorage.getItem('user');
        const user = stored ? JSON.parse(stored) as any : null;
        if (!user?.id) {
            // Pas d'utilisateur connecté -> retourner liste vide
            return [];
        }

    return await projectRepository.fetchProjects();
    } catch (error) {
        console.error('Error fetching projects: ', error);
        throw error;
    }
}

interface CreateProjectResponse {
    success: boolean;
    project?: Project;
    message?: string;
}

export async function CreateProjects(name: string, minMember: number, maxMember: number, organisation: string, pubUrl: string, idGroup: string): Promise<CreateProjectResponse> {
    try {
        // Vérifier qu'un utilisateur est connecté avant d'appeler l'API
        const stored = localStorage.getItem('user');
        const user = stored ? JSON.parse(stored) as any : null;
        
        if (!user?.id) {
            console.log('No user ID found - returning error'); // Debug
            return {
                success: false,
                message: 'Utilisateur requis pour créer un projet'
            };
        }

    const project = await projectRepository.createProject(name, minMember, maxMember, organisation, pubUrl, idGroup);
        return {
            success: true,
            project: project
        };
    } catch (error) {
        console.error('Error sending data to server: ' + error);

        // Axios error avec réponse du serveur
        if (axios.isAxiosError(error) && error.response) {
            console.log('Error status:', error.response.status);
            console.log('Error data:', error.response.data);

            // Retourner la réponse d'erreur structurée du backend
            return error.response.data;
        }

        // Erreur réseau (serveur inaccessible)
        return {
            success: false,
            message: "Impossible de contacter le serveur"
        };
    }
}