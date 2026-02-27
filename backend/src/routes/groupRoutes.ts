import { Router } from 'express';
import { CreateGroup, JoinGroup, GetProjectGroupsByPublicUrl } from '../controllers/groupController';
import { groupActionRateLimit } from '../middleware/rateLimitMiddleware';
import { validate } from '../middleware/validationMiddleware';
import { createGroupSchema, joinGroupSchema, getGroupsByPublicUrlSchema } from '../validation/groupValidation';

const groupRouter = Router();

// Routes pour les groupes avec rate limiting basé sur email
groupRouter.post('/project/:projectId/groups', groupActionRateLimit, validate(createGroupSchema), CreateGroup);
groupRouter.post('/project/:projectId/groups/:groupId/join', groupActionRateLimit, validate(joinGroupSchema), JoinGroup);

// Route pour accéder aux groupes via l'URL publique (pas de rate limit car lecture seule)
groupRouter.get('/public/:publicToken/groups', validate(getGroupsByPublicUrlSchema), GetProjectGroupsByPublicUrl);

export default groupRouter;