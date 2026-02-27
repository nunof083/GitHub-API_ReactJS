import { Request, Response, NextFunction } from 'express';
import { ServiceError } from '../errors/serviceError';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log l'erreur pour le debugging
  console.error('Error:', error.message);
  console.error('Stack:', error.stack);

  if (error instanceof ServiceError) {
    return res.status(error.status).json({
      success: false,
      message: error.message
    });
  }

  // Erreur générique
  res.status(500).json({
    success: false,
    message: 'Internal Server Error'
  });
};
