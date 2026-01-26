import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.services';
import { createUserSchema, updateUserSchema } from '../utils/validation.utils';
import { ForbiddenError } from '../utils/error.utils';

export const UserController = {
    // Get all users
    async getAll(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('user:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const users = await UserService.getAll();
            return res.status(200).json({
                success: true,
                message: 'Users fetched successfully',
                data: users
            });
        } catch (error) {
            next(error);
        }
    },

    // Get user by ID
    async getById(req: Request, res: Response, next: NextFunction) {
        const idToSearch = String(req.params.id);
        if (req.user?.userId !== idToSearch && !req.user?.permissions.includes('user:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const user = await UserService.getById(idToSearch);
            return res.status(200).json({
                success: true,
                message: 'User fetched successfully',
                data: user
            });
        } catch (error) {
            next(error);
        }
    },

    // Create user (public registration)
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = createUserSchema.parse(req.body);
            const user = await UserService.create(email, password);
            return res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: user
            });
        } catch (error) {
            next(error);
        }
    },

    // Update user
    async update(req: Request, res: Response, next: NextFunction) {
        const idToUpdate = String(req.params.id);
        if (req.user?.userId !== idToUpdate && !req.user?.permissions.includes('user:update') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            const data = updateUserSchema.parse(req.body);
            const user = await UserService.update(idToUpdate, data);
            return res.status(200).json({
                success: true,
                message: 'User updated successfully',
                data: user
            });
        } catch (error) {
            next(error);
        }
    },

    // Delete user
    async delete(req: Request, res: Response, next: NextFunction) {
        const idToDelete = String(req.params.id);
        if (req.user?.userId !== idToDelete && !req.user?.permissions.includes('user:delete') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Access denied'));
        }
        try {
            await UserService.delete(idToDelete);
            return res.status(200).json({
                success: true,
                message: 'User deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }
};
