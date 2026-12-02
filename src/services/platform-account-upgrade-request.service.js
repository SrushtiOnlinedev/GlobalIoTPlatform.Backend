const db = require('../config/database');

const upgradeRequestRepository = require(
    '../repositories/platform/platform-account-upgrade-request.repository'
);

const getUpgradeRequests = async (status, page, pageSize) => {
    const connection = await db.getConnection();

    try {
        const result =
            await upgradeRequestRepository.getUpgradeRequests(
                connection,
                status,
                page,
                pageSize
            );

        return {
            requests: result.requests,
            pagination: {
                page,
                pageSize,
                totalItems: result.totalItems,
                totalPages: Math.ceil(
                    result.totalItems / pageSize
                )
            }
        };
    } finally {
        connection.release();
    }
};


const reviewUpgradeRequest = async (
    requestId,
    action,
    platformUserPublicId,
    remarks
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        try {
            // Find and lock the request and its customer.
            const request =
                await upgradeRequestRepository.getUpgradeRequestForUpdate(
                    connection,
                    requestId
                );

            if (!request) {
                const error = new Error(
                    'Account upgrade request not found.'
                );
                error.code = 'UPGRADE_REQUEST_NOT_FOUND';
                throw error;
            }

            if (request.status !== 'PENDING') {
                const error = new Error(
                    'This request has already been reviewed.'
                );
                error.code = 'UPGRADE_REQUEST_ALREADY_REVIEWED';
                throw error;
            }

            // Find the Platform Admin's database ID.
            const reviewer =
                await upgradeRequestRepository.getPlatformUserIdByPublicId(
                    connection,
                    platformUserPublicId
                );

            if (!reviewer) {
                const error = new Error(
                    'Active Platform user not found.'
                );
                error.code = 'PLATFORM_USER_NOT_FOUND';
                throw error;
            }

            let newStatus;

            if (action === 'APPROVE') {
                // Ensure the customer's account type has not changed
                // since this request was submitted.
                if (
                    String(request.customer_account_type_id) !==
                    String(request.current_account_type_id)
                ) {
                    const error = new Error(
                        'Customer account type has changed since this request was submitted.'
                    );
                    error.code = 'ACCOUNT_TYPE_CHANGED';
                    throw error;
                }

                // Make sure the requested account type is active.
                const accountType =
                    await upgradeRequestRepository.getActiveAccountTypeById(
                        connection,
                        request.requested_account_type_id
                    );

                if (!accountType) {
                    const error = new Error(
                        'Requested account type is not active.'
                    );
                    error.code = 'ACCOUNT_TYPE_INACTIVE';
                    throw error;
                }

                // Update customer's account type.
                await upgradeRequestRepository.updateCustomerAccountType(
                    connection,
                    request.customer_id,
                    request.requested_account_type_id
                );

                newStatus = 'APPROVED';
            } else {
                // Rejection does not change the customer's account type.
                newStatus = 'REJECTED';
            }

            // Record the review.
            const affectedRows =
                await upgradeRequestRepository.updateUpgradeRequestReview(
                    connection,
                    requestId,
                    newStatus,
                    reviewer.id,
                    remarks || null
                );

            if (affectedRows !== 1) {
                const error = new Error(
                    'Unable to review this request.'
                );
                error.code = 'UPGRADE_REQUEST_REVIEW_FAILED';
                throw error;
            }

            await connection.commit();

            return {
                requestId,
                status: newStatus
            };
        } catch (error) {
            await connection.rollback();
            throw error;
        }
    } finally {
        connection.release();
    }
};

module.exports = {
    getUpgradeRequests,
    reviewUpgradeRequest
};