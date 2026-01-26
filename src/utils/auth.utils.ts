import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const SALT_ROUNDS = process.env.SALT_ROUNDS ? parseInt(process.env.SALT_ROUNDS) : 10;
const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET || 'access_secret';
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'refresh_secret';
const ACCESS_TOKEN_EXPIRY_IN_MINUTE = process.env.ACCESS_TOKEN_EXPIRY || '15';
const REFRESH_TOKEN_EXPIRY_IN_DAYS = process.env.REFRESH_TOKEN_EXPIRY || '7';
const TEMP_SECRET = process.env.TEMP_TOKEN_SECRET || 'temp_secret';
const TEMP_TOKEN_EXPIRY_IN_MINUTE = process.env.TEMP_TOKEN_EXPIRY || '1';

// Hash password
export const hashPassword = async (password: string) => {
    return bcrypt.hash(password, SALT_ROUNDS);
};

// Compare password
export const comparePassword = (password: string, hash: string) => {
    return bcrypt.compare(password, hash);
};

// Generate tokens
export const generateTokens = (userId: string, email: string, permissions: string[]) => {
    const accessExpiryInSeconds = Number(ACCESS_TOKEN_EXPIRY_IN_MINUTE) * 60; // 15 minutes
    const refreshExpiryInSeconds = Number(REFRESH_TOKEN_EXPIRY_IN_DAYS) * 24 * 60 * 60; // 7 days    

    const accessToken = jwt.sign(
        { userId, email, permissions },
        ACCESS_SECRET,
        { expiresIn: accessExpiryInSeconds }
    );
    const refreshToken = jwt.sign(
        { userId, email, permissions },
        REFRESH_SECRET,
        { expiresIn: refreshExpiryInSeconds });
    return { accessToken, refreshToken };
};

// Generate temporary token
export const generateTempToken = (userId: string, isMfaEnabled: boolean) => {
    const tempExpiryInSeconds = Number(TEMP_TOKEN_EXPIRY_IN_MINUTE) * 60; // 1 minute

    const tempToken = jwt.sign(
        { userId, isMfaEnabled, scope: '2fa_auth' },
        TEMP_SECRET,
        { expiresIn: tempExpiryInSeconds }
    );
    return { tempToken };
}

// Verify access token
export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, ACCESS_SECRET) as { userId: string; email: string; permissions: string[] };
};

// Verify refresh token
export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, REFRESH_SECRET) as { userId: string; email: string; permissions: string[] };
};

// Verify temporary token
export const verifyTempToken = (token: string) => {
    return jwt.verify(token, TEMP_SECRET) as { userId: string; isMfaEnabled: boolean, scope: string};
};
