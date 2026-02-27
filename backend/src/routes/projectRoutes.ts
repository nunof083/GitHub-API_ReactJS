import { Router } from 'express';
import { AllProjects, CreateProject, GetProjectById } from '../controllers/projectController';
import { CreateGroup, JoinGroup, GetProjectGroupsByPublicUrl } from '../controllers/groupController';
import { authenticateToken } from '../middleware/auth';
import { validate } from '../middleware/validationMiddleware';
import { createProjectSchema, getProjectByIdSchema } from '../validation/projectValidation';

const projectRouter = Router();

// Routes protégées par JWT - nécessitent une authentification
projectRouter.get('/', authenticateToken, AllProjects);
projectRouter.post('/', authenticateToken, validate(createProjectSchema), CreateProject);

// Route publique - pas d'authentification nécessaire
projectRouter.get('/:id', validate(getProjectByIdSchema), GetProjectById);

export default projectRouter;