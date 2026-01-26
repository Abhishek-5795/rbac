import { Request, Response, NextFunction } from 'express';
import { RoleService } from '../services/role.services';
import { createRoleSchema, updateRoleSchema } from '../utils/validation.utils';
import { ForbiddenError } from '../utils/error.utils';

export const RoleController = {
    // Get all roles
    async getAll(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('role:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const roles = await RoleService.getAll();
            return res.status(200).json({
                success: true,
                message: 'Roles fetched successfully',
                data: roles
            });
        } catch (error) {
            next(error);
        }
    },

    // Get role by ID
    async getById(req: Request, res: Response, next: NextFunction) {
        const roleId = Number(req.params.id);
        if (!req.user?.roles.includes(roleId) && !req.user?.permissions.includes('role:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const role = await RoleService.getById(roleId);
            return res.status(200).json({
                success: true,
                message: 'Role fetched successfully',
                data: role
            });
        } catch (error) {
            next(error);
        }
    },

    // Create role
    async create(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('role:create') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const data = createRoleSchema.parse(req.body);
            const role = await RoleService.create(data);
            return res.status(201).json({
                success: true,
                message: 'Role created successfully',
                data: role
            });
        } catch (error) {
            next(error);
        }
    },

    // Update role
    async update(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('role:update') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const data = updateRoleSchema.parse(req.body);
            const role = await RoleService.update(Number(req.params.id), data);
            return res.status(200).json({
                success: true,
                message: 'Role updated successfully',
                data: role
            });
        } catch (error) {
            next(error);
        }
    },

    // Delete role
    async delete(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('role:delete') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            await RoleService.delete(Number(req.params.id));
            return res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
};
