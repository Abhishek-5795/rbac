import { z } from 'zod';

// Auth
export const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(6),
});

export const refreshSchema = z.object({
    refreshToken: z.string(),
});

export const verifyTotpSchema = z.object({
    tempToken: z.string().min(1, 'Temp token is required'),
    otp: z.string().length(6, 'OTP must be 6 digits'),
});

// User
export const createUserSchema = z.object({
    email: z.email(),
    password: z.string().min(6),
});

export const updateUserSchema = z.object({
    email: z.email().optional(),
    password: z.string().min(6).optional(),
});

// Role
export const createRoleSchema = z.object({
    name: z.string().min(1),
    // priority: z.number().int().min(0),
    description: z.string().optional(),
});

export const updateRoleSchema = z.object({
    name: z.string().min(1).optional(),
    // priority: z.number().int().min(0).optional(),
    description: z.string().optional(),
});

// Permission
export const createPermissionSchema = z.object({
    resource: z.string().min(1),
    action: z.string().min(1),
});

export const updatePermissionSchema = z.object({
    resource: z.string().min(1).optional(),
    action: z.string().min(1).optional(),
});
