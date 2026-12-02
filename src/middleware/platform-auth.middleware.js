const db = require('../config/database');

const {
    verifyPlatformToken
} = require('../utils/platform-jwt.util');

const platformLoginRepository = require(
    '../repositories/platform/platform-login.repository'
);

const authenticatePlatform = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Platform authentication required.'
        });
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
        return res.status(401).json({
            message: 'Platform authentication required.'
        });
    }

    let payload;

    try {
        payload = verifyPlatformToken(token);
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired platform token.'
        });
    }

    if (
        payload.tokenType !== 'PLATFORM' ||
        !payload.platformUserPublicId
    ) {
        return res.status(401).json({
            message: 'Invalid platform token.'
        });
    }

    let connection;

    try {
        connection = await db.getConnection();

        const activeAdmin =
            await platformLoginRepository.getActivePlatformUserByPublicId(
                connection,
                payload.platformUserPublicId
            );

        if (!activeAdmin) {
            return res.status(401).json({
                message: 'Platform account is inactive or unauthorized.'
            });
        }

        req.auth = payload;

        next();
    } catch (error) {
        console.error('Platform authentication error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

module.exports = {
    authenticatePlatform
};