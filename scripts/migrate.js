require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { randomUUID } = require('crypto');

const DB_NAME = process.env.DB_NAME || 'GlobalIoTPlatformDB';

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
};

const platformSchemaPath = path.join(
    __dirname,
    '..',
    'database',
    'platform',
    'schema'
);

const platformSeedPath = path.join(
    __dirname,
    '..',
    'database',
    'platform',
    'seed'
);

const quoteIdentifier = (value) => {
    if (!/^[a-zA-Z0-9_]+$/.test(value)) {
        throw new Error(`Invalid database name: ${value}`);
    }

    return `\`${value}\``;
};

const getSqlFiles = (folder) => {
    return fs
        .readdirSync(folder)
        .filter(file => file.endsWith('.sql'))
        .sort();
};

const ensureDatabase = async () => {
    const connection = await mysql.createConnection(dbConfig);

    try {
        await connection.query(
            `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(DB_NAME)}`
        );
    } finally {
        await connection.end();
    }
};

const createMigrationTable = async (connection) => {
    await connection.query(`
        CREATE TABLE IF NOT EXISTS migration_history
        (
            id BIGINT AUTO_INCREMENT PRIMARY KEY,
            type VARCHAR(20) NOT NULL,
            file_name VARCHAR(255) NOT NULL,
            applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

            UNIQUE KEY uq_migration_history_type_file
                (type, file_name)
        )
    `);
};

const runFolder = async (connection, folder, type) => {
    const files = getSqlFiles(folder);

    for (const file of files) {
        const [rows] = await connection.execute(
            `
            SELECT id
            FROM migration_history
            WHERE type = ?
              AND file_name = ?
            LIMIT 1
            `,
            [type, file]
        );

        if (rows.length > 0) {
            console.log(`Skipped ${type}: ${file}`);
            continue;
        }

        console.log(`Running ${type}: ${file}`);

        const sql = fs.readFileSync(
            path.join(folder, file),
            'utf8'
        );

        try {
            await connection.query(sql);

            await connection.execute(
                `
                INSERT INTO migration_history
                (
                    type,
                    file_name
                )
                VALUES (?, ?)
                `,
                [type, file]
            );

            console.log(`Completed ${type}: ${file}`);
        } catch (error) {
            console.error(`Failed ${type}: ${file}`);
            throw error;
        }
    }
};

const generateAccountTypePublicIds = async (connection) => {
    const [rows] = await connection.execute(
        `
        SELECT id
        FROM account_types
        WHERE public_id IS NULL
        `
    );

    for (const row of rows) {
        await connection.execute(
            `
            UPDATE account_types
            SET public_id = ?
            WHERE id = ?
            `,
            [randomUUID(), row.id]
        );
    }

    await connection.query(`
        ALTER TABLE account_types
        MODIFY public_id CHAR(36) NOT NULL
    `);
};

const migrate = async () => {
    console.log(`Platform Database: ${DB_NAME}`);

    await ensureDatabase();

    const connection = await mysql.createConnection({
        ...dbConfig,
        database: DB_NAME,
        multipleStatements: true
    });

    try {
        await createMigrationTable(connection);

        await runFolder(
            connection,
            platformSchemaPath,
            'schema'
        );

        await runFolder(
            connection,
            platformSeedPath,
            'seed'
        );

        await generateAccountTypePublicIds(connection);
        console.log('Platform database migration completed successfully.');
    } finally {
        await connection.end();
    }
};

migrate().catch(error => {
    console.error(error);
    process.exit(1);
});