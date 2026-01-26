import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.lib';
import { verifyAccessToken } from '../utils/auth.utils';
import { UnauthorizedError, ForbiddenError } from '../utils/error.utils';

// Extend Request to include user with permissions
declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                email: string;
                roles: number[];
                maxPriority: number;
                permissions: string[];
            };
        }
    }
}

// Auth middleware - verifies JWT token and loads permissions
export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new UnauthorizedError('Login required'));
    }

    try {
        const token = authHeader.split(' ')[1];
        const payload = verifyAccessToken(token);

        const userRoles = await prisma.userRole.findMany({
            where: { userId: payload.userId },
            include: {
                role: {
                    include: {
                        permissions: { include: { permission: true } }
                    }
                }
            },
        });

        // console.log('value of userRoles at auth middleware is: ', userRoles);

        const roles = userRoles.map(ur => ur.role.id);
        const maxPriority = userRoles.length > 0
            ? Math.max(...userRoles.map(ur => ur.role.priority))
            : 0;

        const permissions: string[] = [];
        for (const ur of userRoles) {
            for (const rp of ur.role.permissions) {
                const perm = `${rp.permission.resource}:${rp.permission.action}`;
                if (!permissions.includes(perm)) permissions.push(perm);
            }
        }

        req.user = { userId: payload.userId, email: payload.email, roles, maxPriority, permissions };
        // console.log('value of req.user is: ', req.user);
        
        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return next(new UnauthorizedError('Token expired. Please log in again.'));
        }
        if (error instanceof jwt.JsonWebTokenError) {
            return next(new UnauthorizedError('Invalid token.'));
        }
        next(error);
    }
};


