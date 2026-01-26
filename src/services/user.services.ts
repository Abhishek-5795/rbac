import { prisma } from '../lib/prisma.lib';
import { hashPassword } from '../utils/auth.utils';
import { NotFoundError, ConflictError } from '../utils/error.utils';

export const UserService = {
    // Get all users
    async getAll() {
        return prisma.user.findMany({
            select: { id: true, email: true, createdAt: true, updatedAt: true },
        });
    },

    // Get user by id
    async getById(id: string) {
        // const user = await prisma.user.findUnique({
        //     where: { id },
        //     select: { id: true, email: true, createdAt: true, updatedAt: true },
        // });
        const user = await prisma.user.findUnique({
            where: { id },
            select: { 
                id: true, 
                email: true, 
                createdAt: true, 
                updatedAt: true,
                roles: {
                    select: {
                        role: {
                            select: {
                                id: true,
                                name: true,
                                permissions: {
                                    select: {
                                        permission: {
                                            select: {
                                                id: true,
                                                resource: true,
                                                action: true
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
        });

        if (!user) throw new NotFoundError('User not found');
        
        const formattedUser = {
            ...user,
            roles: user.roles.map(ur => ({
                id: ur.role.id,
                name: ur.role.name,
                permissions: ur.role.permissions.map(rp => rp.permission)
            }))
        };
        return formattedUser;
    },

    // Create user
    async create(email: string, password: string) {
        const exists = await prisma.user.findUnique({ where: { email } });
        if (exists) throw new ConflictError('Email already exists');

        return prisma.user.create({
            data: { email, password: await hashPassword(password) },
            select: { id: true, email: true, createdAt: true },
        });
    },

    // Update user
    async update(id: string, data: { email?: string; password?: string }) {
        await this.getById(id); 

        const updateData: any = {};
        if (data.email) updateData.email = data.email;
        if (data.password) updateData.password = await hashPassword(data.password);

        return prisma.user.update({
            where: { id },
            data: updateData,
            select: { id: true, email: true, updatedAt: true },
        });
    },

    // Delete user
    async delete(id: string) {
        await this.getById(id); 
        return prisma.user.delete({ where: { id } });
    },
};
