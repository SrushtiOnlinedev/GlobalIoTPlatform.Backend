require('dotenv').config();

const platformJwtSecret = process.env.PLATFORM_JWT_SECRET;
const platformJwtExpiresIn =
    process.env.PLATFORM_JWT_EXPIRES_IN || '1h';

if (!platformJwtSecret) {
    throw new Error('PLATFORM_JWT_SECRET is not configured.');
}

module.exports = {
    platformJwtSecret,
    platformJwtExpiresIn
};