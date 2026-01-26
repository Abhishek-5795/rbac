import { id } from 'zod/locales';
import { prisma } from '../lib/prisma.lib';
import { NotFoundError, ConflictError } from '../utils/error.utils';

export const RoleService = {
    // Get all roles
    async getAll() {
        const roles = await prisma.role.findMany({
            select: {
                id: true,
                name: true,
                description: true,
                permissions: {
                    select: {
                        permission: {
                            select: {
                                id: true,
                                resource: true,
                                action: true,
                            },
                        },
                    },
                },    
            },
        });

        const formattedRoles = roles.map(role => ({
            id: role.id,
            name: role.name,
            description: role.description,
            permissions: role.permissions.map(rp => ({
                id: rp.permission.id,
                resource: rp.permission.resource,
                action: rp.permission.action,
            })),
        }));
        return formattedRoles;
    },

    // Get role by id
    async getById(id: number) {
        const role = await prisma.role.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                description: true,
                permissions: {
                    select: {
                        permission: {
                            select: {
                                id: true,
                                resource: true,
                                action: true,
                            },
                        },
                    },
                },    
            },
        });
        if (!role) throw new NotFoundError('Role not found');
        return role;
    },

    // Create role
    async create(data: { name: string; description?: string }) {
        const exists = await prisma.role.findUnique({ where: { name: data.name } });
        if (exists) throw new ConflictError('Role name already exists');

        return prisma.role.create({ data });
    },

    // Update role
    async update(id: number, data: { name?: string; description?: string }) {
        await this.getById(id);
        return prisma.role.update({ where: { id }, data });
    },

    // Delete role
    async delete(id: number) {
        await this.getById(id); 
        return prisma.role.delete({ where: { id } });
    },
};
