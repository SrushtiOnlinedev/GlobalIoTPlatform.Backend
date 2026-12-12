const createUpgradeRequest = async (connection, request) => {
    const [result] = await connection.execute(
        `
        INSERT INTO account_type_upgrade_requests
        (
            customer_id,
            current_account_type_id,
            requested_account_type_id,
            request_reason,
            status
        )
        VALUES (?, ?, ?, ?, ?)
        `,
        [
            request.customerId,
            request.currentAccountTypeId,
            request.requestedAccountTypeId,
            request.reason ?? null,
            'PENDING'
        ]
    );

    return result.insertId;
};

const getCustomerForUpgrade = async (
    connection,
    customerPublicId
) => {
    const [rows] = await connection.execute(
        `
        SELECT
            id AS customerId,
            account_type_id AS currentAccountTypeId
        FROM customers
        WHERE public_id = ?
          AND status = 1
        LIMIT 1
        FOR UPDATE
        `,
        [customerPublicId]
    );

    return rows[0] || null;
};

const getPendingUpgradeRequest = async (
    connection,
    customerId
) => {
    const [rows] = await connection.execute(
        `
        SELECT id
        FROM account_type_upgrade_requests
        WHERE customer_id = ?
          AND status = 'PENDING'
        LIMIT 1
        `,
        [customerId]
    );

    return rows[0] || null;
};

const getUpgradeRequestsByCustomerPublicId = async (
    connection,
    customerPublicId
) => {
    const [rows] = await connection.execute(
        `
        SELECT
            CASE
                WHEN current_type.name = 'End User' THEN 'Default'
                ELSE current_type.name
            END AS current_account_type,

            CASE
                WHEN requested_type.name = 'End User' THEN 'Default'
                ELSE requested_type.name
            END AS requested_account_type,
            aur.request_reason,
            aur.status,
            aur.requested_at,
            aur.reviewed_at,
            aur.remarks
        FROM account_type_upgrade_requests aur

        INNER JOIN customers c
            ON c.id = aur.customer_id

        INNER JOIN account_types current_type
            ON current_type.id = aur.current_account_type_id

        INNER JOIN account_types requested_type
            ON requested_type.id = aur.requested_account_type_id

        WHERE c.public_id = ?
        ORDER BY aur.requested_at DESC
        `,
        [customerPublicId]
    );

    return rows;
};

module.exports = {
    createUpgradeRequest,
    getCustomerForUpgrade,
    getPendingUpgradeRequest,
    getUpgradeRequestsByCustomerPublicId
};