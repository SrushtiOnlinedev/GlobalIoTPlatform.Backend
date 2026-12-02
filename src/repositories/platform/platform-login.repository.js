const getPlatformLoginAccountByEmail = async (connection, email) => {
    const [rows] = await connection.execute(
        `
        SELECT
            pla.id,
            pla.public_id AS login_account_public_id,
            pla.platform_user_id,
            pla.email,
            pla.password_hash,
            pla.status AS login_account_status,
            pu.public_id AS platform_user_public_id,
            pu.name AS platform_user_name,
            pu.email AS platform_user_email,
            pu.status AS platform_user_status
        FROM platform_login_accounts pla
        INNER JOIN platform_users pu
            ON pu.id = pla.platform_user_id
        WHERE pla.email = ?
        LIMIT 1
        `,
        [email]
    );

    return rows[0] || null;
};

const updateLastLogin = async (connection, loginAccountId) => {
    await connection.execute(
        `
        UPDATE platform_login_accounts
        SET last_login_at = CURRENT_TIMESTAMP
        WHERE id = ?
        `,
        [loginAccountId]
    );
};

const getActivePlatformUserByPublicId = async (
    connection,
    platformUserPublicId
) => {
    const [rows] = await connection.execute(
        `
        SELECT pu.public_id
        FROM platform_users pu
        INNER JOIN platform_login_accounts pla
            ON pla.platform_user_id = pu.id
        WHERE pu.public_id = ?
          AND pu.status = 1
          AND pla.status = 1
        LIMIT 1
        `,
        [platformUserPublicId]
    );

    return rows[0] || null;
};

const getActivePlatformRolesByPublicId = async (
    connection,
    platformUserPublicId
) => {
    const [rows] = await connection.execute(
        `
        SELECT pr.code AS role_code
        FROM platform_users pu
        INNER JOIN platform_user_roles pur
            ON pur.platform_user_id = pu.id
        INNER JOIN platform_roles pr
            ON pr.id = pur.platform_role_id
        WHERE pu.public_id = ?
          AND pu.status = 1
          AND pr.status = 1
        `,
        [platformUserPublicId]
    );

    return rows;
};

const getPlatformUserProfileByPublicId = async (
    connection,
    platformUserPublicId
) => {
    const [rows] = await connection.execute(
        `
        SELECT
            pu.public_id AS platform_user_public_id,
            pu.name AS platform_user_name,
            pu.email AS platform_user_email,
            pu.mobile AS platform_user_mobile,
            pr.code AS role_code,
            pr.name AS role_name
        FROM platform_users pu
        LEFT JOIN platform_user_roles pur
            ON pur.platform_user_id = pu.id
        LEFT JOIN platform_roles pr
            ON pr.id = pur.platform_role_id
            AND pr.status = 1
        WHERE pu.public_id = ?
          AND pu.status = 1
        ORDER BY pr.name
        `,
        [platformUserPublicId]
    );

    return rows;
};

module.exports = {
    getPlatformLoginAccountByEmail,
    updateLastLogin,
    getActivePlatformUserByPublicId,
    getActivePlatformRolesByPublicId,
    getPlatformUserProfileByPublicId
};