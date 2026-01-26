import { id } from 'zod/locales';
import { prisma } from '../lib/prisma.lib';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/error.utils';

export const AssignmentService = {
    // Get all roles (for dropdown)
    async getAllRolesForDropdown() {
        return prisma.role.findMany({
            select: { id: true, name: true, priority: true },
            orderBy: { priority: 'desc' },
        });
    },

    // Get all permissions (for dropdown)
    async getAllPermissionsForDropdown() {
        return prisma.permission.findMany({
            select: { id: true, resource: true, action: true },
            orderBy: [{ resource: 'asc' }, { action: 'asc' }],
        });
    },

    // Get user's current roles
    async getUserRoles(userId: string) {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new NotFoundError('User not found');

        return prisma.userRole.findMany({
            where: { userId },
            include: { role: { select: { id: true, name: true, priority: true } } },
        });
    },

    // Grant role to user
    async grantRoleToUser(userId: string, roleId: number, assignedBy: string) {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new NotFoundError('User not found');

        const role = await prisma.role.findUnique({ where: { id: roleId } });
        if (!role) throw new NotFoundError('Role not found');

        const exists = await prisma.userRole.findUnique({
            where: { userId_roleId: { userId, roleId } },
        });
        if (exists) throw new ConflictError('User already has this role');

        return prisma.userRole.create({
            data: { userId, roleId, assignedBy },
            include: { role: { select: { id: true, name: true, priority: true } } },
        });
    },

    // Revoke role from user
    async revokeRoleFromUser(userId: string, roleId: number) {
        const exists = await prisma.userRole.findUnique({
            where: { userId_roleId: { userId, roleId } },
        });
        if (!exists) throw new NotFoundError('User does not have this role');

        return prisma.userRole.delete({
            where: { userId_roleId: { userId, roleId } },
        });
    },

    // Get role's current permissions
    async getRolePermissions(roleId: number) {
        const role = await prisma.role.findUnique({ where: { id: roleId } });
        if (!role) throw new NotFoundError('Role not found');

        return prisma.rolePermission.findMany({
            where: { roleId },
            include: { permission: { select: { id: true, resource: true, action: true } } },
        });
    },

    // Grant permission to role
    async grantPermissionToRole(roleId: number, permissionId: number[], userId?: string) {
        if(!userId) throw new ConflictError('Unauthorized access');
        const role = await prisma.role.findUnique({ where: { id: roleId } });
        if (!role) throw new NotFoundError('Role not found');

        const existingPermission = await prisma.permission.findMany({ 
            where: {
                id: { in: permissionId }
            } 
        });        
        const existingPermissionIds = existingPermission.map(p => p.id);
        const invalidPermissionIds = permissionId.filter(id => !existingPermissionIds.includes(id));
        if (invalidPermissionIds.length > 0) {
            throw new NotFoundError(`Invlid permissions found: ${invalidPermissionIds.join(', ')}`);
        }
        
        const userRoles = await prisma.userRole.findMany({
            where: { userId},
            include: {
                role: {
                    include: {
                        permissions: { include: { permission: true } }
                    }
                }
            },
        });
        const permissionIdsUserHas = userRoles.flatMap(ur => 
            ur.role.permissions.map(rp => rp.permissionId)
        );
        permissionId.forEach(pid => {
            if(!permissionIdsUserHas.includes(pid))
                throw new ForbiddenError('Unauthorized to assign some permissions');    
        });
        // const unauthorizedPermissions = permissionId.filter(pid => !permissionIdsUserHas.includes(pid));
        const existingRolePermissions = await prisma.rolePermission.findMany({
            where: {
                roleId,
                permissionId: { in: permissionId }
            }
        });
        const existingRolePermissionIds = existingRolePermissions.map(rp => rp.permissionId);
        const newPermisssion = permissionId.filter(id => !existingRolePermissionIds.includes(id));          
        if (newPermisssion.length === 0) 
            throw new ConflictError('Role already has all permissions');
        
        const permissionToAdd = newPermisssion.map(pid => ({
            roleId,
            permissionId: pid
        }));

        const permissionGranted = await prisma.rolePermission.createMany({
            data: permissionToAdd,
            skipDuplicates: true,
        });

        return newPermisssion;
    },

    // Revoke permission from role
    async revokePermissionFromRole(roleId: number, permissionId: number[]) {
    
        const existingPermissions = await prisma.rolePermission.findMany({
            where: {
                roleId,
                permissionId: { in: permissionId }
            }
        });
        const existingPermissionIds = existingPermissions.map(p => p.permissionId);
        const missingPermissions = permissionId.filter(id => !existingPermissionIds.includes(id));
        if (missingPermissions.length > 0) {
            throw new NotFoundError(`this roles doesn't have following permission: ${missingPermissions.join(', ')}`);
        }
    
        return prisma.rolePermission.deleteMany({
            where: {
                roleId,
                permissionId: { in: permissionId }
            }
        });
    },

    // Get all users having a specific permission
    async getUsersByPermission(permissionId: number) {
        const permission = await prisma.permission.findUnique({ where: { id: permissionId } });
        if (!permission) throw new NotFoundError('Permission not found');

        const rolePermissions = await prisma.rolePermission.findMany({
            where: { permissionId },
            select: { roleId: true },
        });

        const roleIds = rolePermissions.map(rp => rp.roleId);

        const userRoles = await prisma.userRole.findMany({
            where: { roleId: { in: roleIds } },
            include: {
                user: { select: { id: true, email: true } },
                role: { select: { id: true, name: true } },
            },
        });

        const usersMap = new Map<string, { id: string; email: string; roles: { id: number; name: string }[] }>();
        
        for (const ur of userRoles) {
            if (!usersMap.has(ur.user.id)) {
                usersMap.set(ur.user.id, { id: ur.user.id, email: ur.user.email, roles: [] });
            }
            usersMap.get(ur.user.id)!.roles.push({ id: ur.role.id, name: ur.role.name });
        }

        return Array.from(usersMap.values());
    },
};
