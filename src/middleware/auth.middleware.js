const { verifyToken } = require('../utils/jwt.util');
const db = require('../config/database');

const customerRepository = require(
    '../repositories/customer/customer.repository'
);

const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication required.'
        });
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
        return res.status(401).json({
            message: 'Authentication required.'
        });
    }

    let payload;

    try {
        payload = verifyToken(token);
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token.'
        });
    }

    if (!payload.userPublicId || !payload.customerPublicId) {
        return res.status(401).json({
            message: 'Invalid or expired token.'
        });
    }

    let connection;
    let customer;

    try {
        connection = await db.getConnection();

        customer = await customerRepository.getCustomerByPublicId(
            connection,
            payload.customerPublicId
        );
    } catch (error) {
        console.error('Customer authentication error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    } finally {
        if (connection) {
            connection.release();
        }
    }

    if (!customer) {
        return res.status(403).json({
            message: 'Customer account is inactive or unavailable.'
        });
    }

    req.auth = payload;

    return next();
};

module.exports = {
    authenticate
};