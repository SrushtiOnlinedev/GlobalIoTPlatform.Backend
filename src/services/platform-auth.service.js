const bcrypt = require('bcrypt');

const db = require('../config/database');

const {
    platformJwtExpiresIn
} = require('../config/platform-jwt');

const platformJwtUtil = require('../utils/platform-jwt.util');

const platformLoginRepository = require(
    '../repositories/platform/platform-login.repository'
);

const login = async (data) => {
    const connection = await db.getConnection();

    try {
        const account =
            await platformLoginRepository.getPlatformLoginAccountByEmail(
                connection,
                data.email
            );

        if (
            !account ||
            account.login_account_status !== 1 ||
            account.platform_user_status !== 1
        ) {
            throw new Error('INVALID_CREDENTIALS');
        }

        const passwordValid = await bcrypt.compare(
            data.password,
            account.password_hash
        );

        if (!passwordValid) {
            throw new Error('INVALID_CREDENTIALS');
        }

        await platformLoginRepository.updateLastLogin(
            connection,
            account.id
        );

        const accessToken =
            platformJwtUtil.generatePlatformToken({
                platformUserPublicId: account.platform_user_public_id,
                tokenType: 'PLATFORM'
            });

        return {
            accessToken,
            tokenType: 'Bearer',
            expiresIn: platformJwtExpiresIn
        };
    } finally {
        connection.release();
    }
};

const getCurrentPlatformUser = async (platformUserPublicId) => {
    const connection = await db.getConnection();

    try {
        const rows =
            await platformLoginRepository.getPlatformUserProfileByPublicId(
                connection,
                platformUserPublicId
            );

        if (!rows.length) {
            const error = new Error('Platform user not found.');
            error.code = 'PLATFORM_USER_NOT_FOUND';
            throw error;
        }

        const user = rows[0];

        const roles = [
            ...new Map(
                rows
                    .filter(row => row.role_code)
                    .map(row => [
                        row.role_code,
                        {
                            code: row.role_code,
                            name: row.role_name
                        }
                    ])
            ).values()
        ];

        return {
            platformUserPublicId: user.platform_user_public_id,
            name: user.platform_user_name,
            email: user.platform_user_email,
            mobile: user.platform_user_mobile,
            roles
        };
    } finally {
        connection.release();
    }
};

module.exports = {
    login,
    getCurrentPlatformUser
};