import { prisma } from '../lib/prisma.lib';
import { NotFoundError, ConflictError } from '../utils/error.utils';

export const PermissionService = {
    // Get all permissions
    async getAll() {
        return prisma.permission.findMany();
    },

    // Get permission by id
    async getById(id: number) {
        const permission = await prisma.permission.findUnique({ where: { id } });
        if (!permission) throw new NotFoundError('Permission not found');
        return permission;
    },

    // Create permission
    async create(data: { resource: string; action: string }) {
        const exists = await prisma.permission.findFirst({
            where: { resource: data.resource, action: data.action },
        });
        if (exists) throw new ConflictError('Permission already exists');

        return prisma.permission.create({ data });
    },

    // Update permission
    async update(id: number, data: { resource?: string; action?: string }) {
        await this.getById(id);
        return prisma.permission.update({ where: { id }, data });
    },

    // Delete permission
    async delete(id: number) {
        await this.getById(id);
        return prisma.permission.delete({ where: { id } });
    },
};
