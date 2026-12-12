const getCustomers = async (connection, page, pageSize) => {
    const offset = (page - 1) * pageSize;

    const [rows] = await connection.execute(
        `
        SELECT
            c.public_id AS customer_public_id,
            c.name AS customer_name,
            c.email AS customer_email,
            c.mobile AS customer_mobile,
            at.name AS account_type,
            c.status AS customer_status,
            cdb.status AS database_status,
            cdb.provisioning_status,
            c.created_at
        FROM customers c
        INNER JOIN account_types at
            ON at.id = c.account_type_id
        LEFT JOIN customer_databases cdb
            ON cdb.customer_id = c.id
        ORDER BY c.created_at DESC, c.id DESC
        LIMIT ? OFFSET ?
        `,
        [pageSize, offset]
    );

    const [countRows] = await connection.execute(
        `
        SELECT COUNT(*) AS total_items
        FROM customers
        `
    );

    return {
        customers: rows,
        totalItems: Number(countRows[0].total_items)
    };
};

const getCustomerByPublicId = async (connection, customerPublicId) => {
    const [rows] = await connection.execute(
        `
        SELECT
            c.public_id AS customer_public_id,
            c.name AS customer_name,
            c.email AS customer_email,
            c.mobile AS customer_mobile,
            c.address,
            c.city,
            c.state,
            c.country,
            c.pincode,
            at.name AS account_type,
            c.status AS customer_status,
            cdb.status AS database_status,
            cdb.provisioning_status,
            c.created_at,
            c.updated_at
        FROM customers c
        INNER JOIN account_types at
            ON at.id = c.account_type_id
        LEFT JOIN customer_databases cdb
            ON cdb.customer_id = c.id
        WHERE c.public_id = ?
        LIMIT 1
        `,
        [customerPublicId]
    );

    return rows[0] || null;
};

const updateCustomerStatus = async (
    connection,
    customerPublicId,
    status
) => {
    const [customers] = await connection.execute(
        `
        SELECT id
        FROM customers
        WHERE public_id = ?
        LIMIT 1
        `,
        [customerPublicId]
    );

    if (customers.length === 0) {
        return false;
    }

    await connection.execute(
        `
        UPDATE customers
        SET status = ?
        WHERE id = ?
        `,
        [status, customers[0].id]
    );

    return true;
};

module.exports = {
    getCustomers,
    getCustomerByPublicId,
    updateCustomerStatus
};