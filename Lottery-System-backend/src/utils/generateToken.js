import jwt from 'jsonwebtoken';

export const generateToken = (payload) => {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRY || '7d';

    if (!secret || secret.length < 32) {
        throw new Error('JWT_SECRET must be at least 32 characters long');
    }

    return jwt.sign(
        {
            userId: payload.userId,
            email: payload.email,
            role: payload.role,
            tokenVersion: payload.tokenVersion || 1
        },
        secret,
        {
            expiresIn,
            algorithm: 'HS256',
            issuer: 'lottery-system',
            audience: 'lottery-api'
        }
    );
};

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256'],
            issuer: 'lottery-system',
            audience: 'lottery-api'
        });
    } catch (error) {
        throw error;
    }
};

export const decodeToken = (token) => {
    return jwt.decode(token);
};

export const generateRefreshToken = (payload) => {
    return jwt.sign(
        {
            userId: payload.userId,
            type: 'refresh'
        },
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        {
            expiresIn: '30d',
            algorithm: 'HS256'
        }
    );
};

export default generateToken;