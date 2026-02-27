import { Router } from 'express'
import { verifyUser } from '../controllers/userController'
import { loginRateLimit } from '../middleware/rateLimitMiddleware'
import { validate } from '../middleware/validationMiddleware'
import { loginSchema } from '../validation/userValidation'

const userRouter = Router();

userRouter.post('/login', loginRateLimit, validate(loginSchema), verifyUser);

export default userRouter;