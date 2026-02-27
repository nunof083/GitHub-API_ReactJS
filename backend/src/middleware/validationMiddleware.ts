import { Request, Response, NextFunction } from 'express';
import { ObjectSchema } from 'yup';

export const validate = (schema: ObjectSchema<any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.validate({
        body: req.body,
        query: req.query,
        params: req.params
      }, { abortEarly: false }); // abortEarly: false pour avoir toutes les erreurs

      next();
    } catch (error: any) {
      res.status(400).json({
        error: 'Données invalides',
        details: error.errors || [error.message]
      });
    }
  };
};
