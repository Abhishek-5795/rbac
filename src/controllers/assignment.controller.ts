import { Request, Response, NextFunction } from 'express';
import { AssignmentService } from '../services/assignment.services';
import { ForbiddenError } from '../utils/error.utils';

export const AssignmentController = {
    // Get all roles for dropdown
    async getRolesDropdown(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('role:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const roles = await AssignmentService.getAllRolesForDropdown();
            return res.status(200).json({
                success: true,
                message: 'Roles fetched successfully',
                data: roles
            });
        } catch (error) {
            next(error);
        }
    },

    // Get all permissions for dropdown
    async getPermissionsDropdown(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('permission:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const permissions = await AssignmentService.getAllPermissionsForDropdown();
            return res.status(200).json({
                success: true,
                message: 'Permissions fetched successfully',
                data: permissions
            });
        } catch (error) {
            next(error);
        }
    },

    // Get user's roles
    async getUserRoles(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('user:view') && !req.user?.permissions.includes('role:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const roles = await AssignmentService.getUserRoles(String(req.params.userId));
            return res.status(200).json({
                success: true,
                message: roles.length === 0 ? 'User does not have any roles' : 'User roles fetched successfully',
                data: roles
            });
        } catch (error) {
            next(error);
        }
    },

    // Grant role to user
    async grantRoleToUser(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('role:grant') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const { roleId } = req.body;
            if (roleId === 1 && req.user?.maxPriority < 100) {
                return next(new ForbiddenError('Only superadmin can grant superadmin role'));
            }
            const result = await AssignmentService.grantRoleToUser(
                String(req.params.userId),
                Number(roleId),
                req.user?.userId
            );
            return res.status(201).json({
                success: true,
                message: 'Role granted successfully',
                data: result
            });
        } catch (error) {
            next(error);
        }
    },

    // Revoke role from user
    async revokeRoleFromUser(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('role:revoke') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const roleId = Number(req.params.roleId);
            if (roleId === 1 && req.user?.maxPriority < 100) {
                return next(new ForbiddenError('Only superadmin can revoke superadmin role'));
            }
            await AssignmentService.revokeRoleFromUser(String(req.params.userId), roleId);
            return res.status(204).send();
        } catch (error) {
            next(error);
        }
    },

    // Get role's permissions
    async getRolePermissions(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('role:view') && !req.user?.permissions.includes('permission:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const roleId = Number(req.params.roleId);
            if (roleId === 1 && req.user?.maxPriority < 100) {
                return next(new ForbiddenError('Only superadmin can view superadmin permissions'));
            }
            const permissions = await AssignmentService.getRolePermissions(roleId);
            return res.status(200).json({
                success: true,
                message: 'Role permissions fetched successfully',
                data: permissions
            });
        } catch (error) {
            next(error);
        }
    },

    // Grant permission to role
    async grantPermissionToRole(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('permission:assign') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const { permissionId } = req.body;
            const result = await AssignmentService.grantPermissionToRole(
                Number(req.params.roleId),
                permissionId,
                req.user?.userId
            );
            return res.status(201).json({
                success: true,
                message: 'Permission granted successfully',
                data: result
            });
        } catch (error) {
            next(error);
        }
    },

    // Revoke permission from role
    async revokePermissionFromRole(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('permission:remove') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const { permissionId } = req.body;
            await AssignmentService.revokePermissionFromRole(
                Number(req.params.roleId),
                permissionId
            );
            return res.status(204).send();
        } catch (error) {
            next(error);
        }
    },

    // Get users by permission
    async getUsersByPermission(req: Request, res: Response, next: NextFunction) {
        if (!req.user?.permissions.includes('user:view') && !req.user?.permissions.includes('permission:view') && req.user?.maxPriority !== 100) {
            return next(new ForbiddenError('Privilege access required'));
        }
        try {
            const users = await AssignmentService.getUsersByPermission(Number(req.params.permissionId));
            return res.status(200).json({
                success: true,
                message: 'Users fetched successfully',
                data: users
            });
        } catch (error) {
            next(error);
        }
    }
};
