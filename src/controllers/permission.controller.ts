import { Request, Response, NextFunction } from 'express';
import { PermissionService } from '../services/permission.services';
import { createPermissionSchema, updatePermissionSchema } from '../utils/validation.utils';
import { ForbiddenError } from '../utils/error.utils';

export const PermissionController = {
    // Get all permissions
    async getAll(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('permission:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const permissions = await PermissionService.getAll();
            return res.status(200).json({
                success: true,
                message: 'Permissions fetched successfully',
                data: permissions
            });
        } catch (error) {
            next(error);
        }
    },

    // Get permission by ID
    async getById(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('permission:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const permission = await PermissionService.getById(Number(req.params.id));
            return res.status(200).json({
                success: true,
                message: 'Permission fetched successfully',
                data: permission
            });
        } catch (error) {
            next(error);
        }
    },

    // Create permission
    async create(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('permission:create') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const data = createPermissionSchema.parse(req.body);
            const permission = await PermissionService.create(data);
            return res.status(201).json({
                success: true,
                message: 'Permission created successfully',
                data: permission
            });
        } catch (error) {
            next(error);
        }
    },

    // Update permission
    async update(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('permission:update') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const data = updatePermissionSchema.parse(req.body);
            const permission = await PermissionService.update(Number(req.params.id), data);
            return res.status(200).json({
                success: true,
                message: 'Permission updated successfully',
                data: permission
            });
        } catch (error) {
            next(error);
        }
    },

    // Delete permission
    async delete(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('permission:delete') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            await PermissionService.delete(Number(req.params.id));
            return res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
};
