const platformAuthService = require('../services/platform-auth.service');

const platformLoginDto = require('../dto/platform-auth/login.dto');

const login = async (req, res) => {
    try {
        const data = platformLoginDto.parse(req.body);

        const result = await platformAuthService.login(data);

        return res.status(200).json({
            message: 'Platform login successful.',
            accessToken: result.accessToken,
            tokenType: result.tokenType,
            expiresIn: result.expiresIn
        });

    } catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({
                message: 'Validation failed',
                errors: error.issues.map(issue => ({
                    field: issue.path.join('.'),
                    message: issue.message
                }))
            });
        }

        if (error.message === 'INVALID_CREDENTIALS') {
            return res.status(401).json({
                message: 'Invalid credentials.'
            });
        }

        console.error('Platform login error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};

const getCurrentUser = async (req, res) => {
    try {
        const user =
            await platformAuthService.getCurrentPlatformUser(
                req.auth.platformUserPublicId
            );

        return res.status(200).json({
            message: 'Platform user retrieved successfully.',
            user
        });
    } catch (error) {
        if (error.code === 'PLATFORM_USER_NOT_FOUND') {
            return res.status(404).json({
                message: 'Platform user not found.'
            });
        }

        console.error('Get platform user error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};

module.exports = {
    login,
    getCurrentUser
};