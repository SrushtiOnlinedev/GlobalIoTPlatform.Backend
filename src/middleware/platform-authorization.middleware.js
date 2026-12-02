const db = require('../config/database');

const platformLoginRepository = require(
    '../repositories/platform/platform-login.repository'
);

const authorizePlatformRole = (requiredRole) => {
    return async (req, res, next) => {
        if (!req.auth || !req.auth.platformUserPublicId) {
            return res.status(401).json({
                message: 'Platform authentication required.'
            });
        }

        let connection;

        try {
            connection = await db.getConnection();

            const roles =
                await platformLoginRepository.getActivePlatformRolesByPublicId(
                    connection,
                    req.auth.platformUserPublicId
                );

            const hasRequiredRole = roles.some(
                role => role.role_code === requiredRole
            );

            if (!hasRequiredRole) {
                return res.status(403).json({
                    message: 'Platform access denied.'
                });
            }

            next();
        } catch (error) {
            console.error('Platform authorization error:', error);

            return res.status(500).json({
                message: 'An unexpected error occurred.'
            });
        } finally {
            if (connection) {
                connection.release();
            }
        }
    };
};

module.exports = {
    authorizePlatformRole
};