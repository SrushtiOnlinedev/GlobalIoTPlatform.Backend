const jwt = require('jsonwebtoken');

const {
    platformJwtSecret,
    platformJwtExpiresIn
} = require('../config/platform-jwt');

const generatePlatformToken = (payload) => {
    return jwt.sign(
        payload,
        platformJwtSecret,
        {
            expiresIn: platformJwtExpiresIn
        }
    );
};

const verifyPlatformToken = (token) => {
    return jwt.verify(
        token,
        platformJwtSecret
    );
};

module.exports = {
    generatePlatformToken,
    verifyPlatformToken
};
