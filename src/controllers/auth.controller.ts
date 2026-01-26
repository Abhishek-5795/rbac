import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.services';
import { MfaService } from '../services/mfa.services';
import { loginSchema, refreshSchema, verifyTotpSchema } from '../utils/validation.utils';

export const AuthController = {
    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = loginSchema.parse(req.body);
            const result = await AuthService.login(email, password);

            if (result.mfaSetupRequired) {
                const qrCodeURL = await MfaService.generateMfaSetup(email);
                return res.status(200).json({
                    success: true,
                    message: 'MFA setup required. Scan QR code with authenticator app.',
                    data: {
                        tempToken: result.tempToken,
                        qrCodeURL,
                        mfaSetupRequired: true
                    }
                });
            }

            return res.status(200).json({
                success: true,
                message: 'TOTP verification required.',
                data: {
                    tempToken: result.tempToken,
                    mfaSetupRequired: false
                }
            });
        } catch (error) {
            next(error);
        }
    },

    // Verify TOTP - validates OTP and returns full tokens + user details
    async verifyTotp(req: Request, res: Response, next: NextFunction) {
        try {
            const { tempToken, otp } = verifyTotpSchema.parse(req.body);
            const result = await MfaService.verifyTotpAndLogin(tempToken, otp);

            return res.status(200).json({
                success: true,
                message: 'Authentication successful.',
                data: result
            });
        } catch (error) {
            next(error);
        }
    },

    // Refresh token
    async refresh(req: Request, res: Response, next: NextFunction) {
        try {
            const { refreshToken } = refreshSchema.parse(req.body);
            const tokens = await AuthService.refresh(refreshToken);

            return res.status(200).json({
                success: true,
                message: 'Token refreshed successfully.',
                data: tokens
            });
        } catch (error) {
            next(error);
        }
    }
};
