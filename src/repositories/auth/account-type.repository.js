const getByName = async (connection, name) => {
    const [rows] = await connection.execute(
        `
        SELECT id, name
        FROM account_types
        WHERE name = ?
          AND status = 1
        LIMIT 1
        `,
        [name]
    );

    return rows[0] || null;
};

const getByPublicId = async (connection, publicId) => {
    const [rows] = await connection.execute(
        `
        SELECT id, public_id, name, description
        FROM account_types
        WHERE public_id = ?
          AND status = 1
          AND name <> 'End User'
        LIMIT 1
        `,
        [publicId]
    );

    return rows[0] || null;
};

const getActiveAccountTypes = async (connection) => {
    const [rows] = await connection.execute(
        `
        SELECT
            public_id AS publicId,
            name,
            description
        FROM account_types
        WHERE status = 1
          AND name <> 'End User'
        ORDER BY id ASC
        `
    );

    return rows;
};

module.exports = {
    getByName,
    getByPublicId,
    getActiveAccountTypes
};