import { prisma } from '../lib/prisma.lib';
import { comparePassword, generateTempToken, generateTokens, verifyRefreshToken } from '../utils/auth.utils';
import { NotFoundError, UnauthorizedError } from '../utils/error.utils';

export const AuthService = {
    // Login - validates credentials and returns temp token for MFA
    async login(email: string, password: string) {
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || !await comparePassword(password, user.password)) {
            throw new NotFoundError('Invalid credentials');
        }

        const { tempToken } = generateTempToken(user.id, user.isTwoFactorEnabled);

        if (user.isTwoFactorEnabled) {
            return { tempToken, mfaSetupRequired: false };
        }

        return { tempToken, mfaSetupRequired: true };
    },

    // Refresh token
    async refresh(refreshToken: string) {
        try {
            const payload = verifyRefreshToken(refreshToken);
            const user = await prisma.user.findUnique({
                where: { id: payload.userId, email: payload.email },
                select: {
                    id: true,
                    email: true,
                    roles: {
                        select: {
                            role: {
                                select: {
                                    name: true,
                                    permissions: {
                                        select: {
                                            permission: {
                                                select: {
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
                }
            });

            if (!user) {
                throw new UnauthorizedError('User not found');
            }

            const permissions = user.roles.flatMap(ur =>
                ur.role.permissions.map(rp => `${rp.permission.resource}:${rp.permission.action}`)
            );

            const tokens = generateTokens(user.id, user.email, permissions);
            return tokens;
        } catch {
            throw new UnauthorizedError('Invalid refresh token');
        }
    },
};
