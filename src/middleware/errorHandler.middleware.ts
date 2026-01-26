import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/error.utils';

export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    console.error("error name: ", err.message);
    if (err instanceof ZodError) { 
        res.status(400).json({
            success: false,
            message: 'Validation Error',
            // errors: err.errors,
        });
        return;
    }

    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
        return;
    }   

    res.status(500).json({
        status: 'error',
        message: 'Internal Server Error',
    }); 

    return

}
    
