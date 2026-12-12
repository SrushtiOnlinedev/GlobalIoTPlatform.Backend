const getUpgradeRequests = async (
    connection,
    status,
    page,
    pageSize
) => {
    const offset = (page - 1) * pageSize;

    const whereClause = status
        ? 'WHERE aur.status = ?'
        : '';

    const filterParams = status
        ? [status]
        : [];

    const [rows] = await connection.execute(
        `
        SELECT
            aur.id AS request_id,

            c.public_id AS customer_public_id,
            c.name AS customer_name,
            c.email AS customer_email,
            c.mobile AS customer_mobile,
            c.status AS customer_status,

            current_type.name AS current_account_type,
            requested_type.name AS requested_account_type,

            aur.status,
            aur.requested_at,
            aur.reviewed_at,
            reviewer.name AS reviewed_by_name,
            aur.request_reason,
            aur.remarks

        FROM account_type_upgrade_requests aur

        INNER JOIN customers c
            ON c.id = aur.customer_id

        INNER JOIN account_types current_type
            ON current_type.id = aur.current_account_type_id

        INNER JOIN account_types requested_type
            ON requested_type.id = aur.requested_account_type_id

        LEFT JOIN platform_users reviewer
            ON reviewer.id = aur.reviewed_by_platform_user_id

        ${whereClause}

        ORDER BY aur.requested_at DESC, aur.id DESC

        LIMIT ? OFFSET ?
        `,
        [...filterParams, pageSize, offset]
    );

    const [countRows] = await connection.execute(
        `
        SELECT COUNT(*) AS total_items
        FROM account_type_upgrade_requests aur
        ${whereClause}
        `,
        filterParams
    );

    return {
        requests: rows,
        totalItems: Number(countRows[0].total_items)
    };
};


// Get and lock the request and its customer during review.
const getUpgradeRequestForUpdate = async (
    connection,
    requestId
) => {
    const [rows] = await connection.execute(
        `
        SELECT
            aur.id,
            aur.customer_id,
            aur.current_account_type_id,
            aur.requested_account_type_id,
            aur.status,

            c.account_type_id AS customer_account_type_id

        FROM account_type_upgrade_requests aur

        INNER JOIN customers c
            ON c.id = aur.customer_id

        WHERE aur.id = ?

        FOR UPDATE
        `,
        [requestId]
    );

    return rows[0] || null;
};


// Check that the requested account type is still active.
const getActiveAccountTypeById = async (
    connection,
    accountTypeId
) => {
    const [rows] = await connection.execute(
        `
        SELECT id
        FROM account_types
        WHERE id = ?
          AND status = 1
        LIMIT 1
        FOR UPDATE
        `,
        [accountTypeId]
    );

    return rows[0] || null;
};


// Change the customer's account type.
const updateCustomerAccountType = async (
    connection,
    customerId,
    accountTypeId
) => {
    const [result] = await connection.execute(
        `
        UPDATE customers
        SET account_type_id = ?
        WHERE id = ?
        `,
        [accountTypeId, customerId]
    );

    return result.affectedRows;
};


// Record approval or rejection.
const updateUpgradeRequestReview = async (
    connection,
    requestId,
    status,
    reviewedByPlatformUserId,
    remarks
) => {
    const [result] = await connection.execute(
        `
        UPDATE account_type_upgrade_requests
        SET
            status = ?,
            reviewed_at = CURRENT_TIMESTAMP,
            reviewed_by_platform_user_id = ?,
            remarks = ?
        WHERE id = ?
          AND status = 'PENDING'
        `,
        [
            status,
            reviewedByPlatformUserId,
            remarks,
            requestId
        ]
    );

    return result.affectedRows;
};

const getPlatformUserIdByPublicId = async (
    connection,
    platformUserPublicId
) => {
    const [rows] = await connection.execute(
        `
        SELECT id
        FROM platform_users
        WHERE public_id = ?
          AND status = 1
        LIMIT 1
        `,
        [platformUserPublicId]
    );

    return rows[0] || null;
};

module.exports = {
    getUpgradeRequests,
    getUpgradeRequestForUpdate,
    getActiveAccountTypeById,
    updateCustomerAccountType,
    updateUpgradeRequestReview,
    getPlatformUserIdByPublicId
};