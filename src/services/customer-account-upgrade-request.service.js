const db = require('../config/database');

const accountTypeRepository = require(
    '../repositories/auth/account-type.repository'
);

const upgradeRequestRepository = require(
    '../repositories/auth/account-type-upgrade-request.repository'
);

const createError = (code, message) => {
    const error = new Error(message);
    error.code = code;
    return error;
};

// Get available account categories
const getAvailableAccountTypes = async () => {
    const connection = await db.getConnection();

    try {
        return await accountTypeRepository.getActiveAccountTypes(
            connection
        );
    } finally {
        connection.release();
    }
};

// Submit a customer account-type change request
const submitUpgradeRequest = async (
    customerPublicId,
    requestedAccountTypePublicId,
    reason
) => {
    const connection = await db.getConnection();

    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        const customer =
            await upgradeRequestRepository.getCustomerForUpgrade(
                connection,
                customerPublicId
            );

        if (!customer) {
            throw createError(
                'CUSTOMER_NOT_FOUND',
                'Customer not found.'
            );
        }

        const requestedAccountType =
            await accountTypeRepository.getByPublicId(
                connection,
                requestedAccountTypePublicId
            );

        if (!requestedAccountType) {
            throw createError(
                'ACCOUNT_TYPE_NOT_FOUND',
                'Invalid or inactive account type.'
            );
        }

        if (
            customer.currentAccountTypeId ===
            requestedAccountType.id
        ) {
            throw createError(
                'ACCOUNT_TYPE_UNCHANGED',
                'Customer already has this account type.'
            );
        }

        const pendingRequest =
            await upgradeRequestRepository.getPendingUpgradeRequest(
                connection,
                customer.customerId
            );

        if (pendingRequest) {
            throw createError(
                'PENDING_REQUEST_EXISTS',
                'A pending account type change request already exists.'
            );
        }

        await upgradeRequestRepository.createUpgradeRequest(
            connection,
            {
                customerId: customer.customerId,
                currentAccountTypeId:
                    customer.currentAccountTypeId,
                requestedAccountTypeId:
                    requestedAccountType.id,
                reason
            }
        );

        await connection.commit();
        transactionStarted = false;
    } catch (error) {
        if (transactionStarted) {
            await connection.rollback();
        }

        throw error;
    } finally {
        connection.release();
    }
};

// Get the authenticated customer's request history
const getMyUpgradeRequests = async (customerPublicId) => {
    const connection = await db.getConnection();

    try {
        return await upgradeRequestRepository
            .getUpgradeRequestsByCustomerPublicId(
                connection,
                customerPublicId
            );
    } finally {
        connection.release();
    }
};

module.exports = {
    getAvailableAccountTypes,
    submitUpgradeRequest,
    getMyUpgradeRequests
};