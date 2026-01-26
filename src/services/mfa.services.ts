import {generateSecret, generateURI, verify} from 'otplib';
import qrcode from 'qrcode';
import { prisma } from '../lib/prisma.lib';
import { verifyTempToken, generateTokens } from '../utils/auth.utils';
import { UnauthorizedError, NotFoundError } from '../utils/error.utils';

export const MfaService = {
    // Generate MFA setup - creates secret and QR code
    async generateMfaSetup(email: string) {
        const secret = generateSecret();
        const uri = generateURI({
            issuer: email, 
            label: 'RBAC App', 
            secret
        });

        await prisma.user.update({
            where: { email },
            data: { twoFactorSecret: secret }
        });

        const qrCodeDataURL = await qrcode.toDataURL(uri);
        return qrCodeDataURL;
    },

    // Verify TOTP and complete login
    async verifyTotpAndLogin(tempToken: string, otp: string) {
        let payload;
        try {
            payload = verifyTempToken(tempToken);
        } catch {
            throw new UnauthorizedError('Invalid or expired token. Please login again.');
        }

        if (payload.scope !== '2fa_auth') {
            throw new UnauthorizedError('Invalid token scope');
        }

        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: {
                id: true,
                email: true,
                twoFactorSecret: true,
                isTwoFactorEnabled: true,
                roles: {
                    select: {
                        role: {
                            select: {
                                id: true,
                                name: true,
                                priority: true,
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
            throw new NotFoundError('User not found');
        }

        if (!user.twoFactorSecret) {
            throw new UnauthorizedError('MFA not configured. Please login again.');
        }

        const isValid = await verify({
            token: otp,
            secret: user.twoFactorSecret
        });

        if (!isValid) {
            throw new UnauthorizedError('Invalid OTP code');
        }

        if (!user.isTwoFactorEnabled) {
            await prisma.user.update({
                where: { id: user.id },
                data: { isTwoFactorEnabled: true }
            });
        }

        const permissions = user.roles.flatMap(ur =>
            ur.role.permissions.map(rp => `${rp.permission.resource}:${rp.permission.action}`)
        );

        const roles = user.roles.map(ur => ({
            id: ur.role.id,
            name: ur.role.name,
            // priority: ur.role.priority
        }));

        const tokens = generateTokens(user.id, user.email, permissions);

        return {
            ...tokens,
            user: {
                id: user.id,
                email: user.email,
                roles,
                permissions
            }
        };
    }
};