import { ProjectService } from '../services/projectService';
import { Request, Response, NextFunction } from 'express';

const projectService = new ProjectService();

export const AllProjects = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.userId!; // Obtenu depuis le token JWT

        const projects = await projectService.getAllProjectsByUser(userId);
        res.json(projects);
    } catch (error) {
        next(error);
    }
}

export const CreateProject = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, minMember, maxMember, organisation, pubUrl, idGroup } = req.body;
        const userId = req.userId!; // Obtenu depuis le token JWT

        const newProject = await projectService.createProject(name, minMember, maxMember, organisation, pubUrl, idGroup, userId);

        res.status(201).json(newProject);
    } catch (error) {
        next(error);
    }
}

export const GetProjectById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const projectId = parseInt(req.params.id, 10);
        
        const project = await projectService.getProjectById(projectId);

        res.json(project);
    } catch (error) {
        next(error);
    }
}
