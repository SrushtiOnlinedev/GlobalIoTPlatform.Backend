
require('dotenv').config();

const readline = require('readline');
const bcrypt = require('bcrypt');
const { randomUUID } = require('crypto');
const db = require('../src/config/database');

const ask = (rl, question) =>
    new Promise(resolve => rl.question(question, resolve));

const askHidden = () => new Promise((resolve, reject) => {
    const input = process.stdin;

    if (!input.isTTY || !input.setRawMode) {
        return reject(new Error('Run this script in a terminal.'));
    }

    process.stdout.write('Password: ');
    input.setRawMode(true);
    input.resume();

    let value = '';

    const finish = result => {
        input.removeListener('data', onData);
        input.setRawMode(false);
        input.pause();
        process.stdout.write('\n');
        resolve(result);
    };

    const onData = buffer => {
        for (const char of buffer.toString()) {
            if (char === '\u0003') {
                input.setRawMode(false);
                process.exit(1);
            }

            if (char === '\r' || char === '\n') {
                finish(value);
                return;
            }

            if (char === '\u007f' || char === '\b') {
                value = value.slice(0, -1);
            } else {
                value += char;
            }
        }
    };

    input.on('data', onData);
});

const createAdmin = async () => {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    let name;
    let email;

    try {
        name = (await ask(rl, 'Admin name: ')).trim();
        email = (await ask(rl, 'Admin email: ')).trim().toLowerCase();
    } finally {
        rl.close();
    }

    const password = await askHidden();

    if (!name || !email || !password) {
        throw new Error('Name, email and password are required.');
    }

    if (password.length < 8) {
        throw new Error('Password must contain at least 8 characters.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [existing] = await connection.execute(
            `SELECT id FROM platform_users WHERE email = ?
             UNION
             SELECT id FROM platform_login_accounts WHERE email = ?
             LIMIT 1`,
            [email, email]
        );

        if (existing.length > 0) {
            throw new Error('This email is already registered.');
        }

        const [userResult] = await connection.execute(
            `INSERT INTO platform_users (public_id, name, email)
             VALUES (?, ?, ?)`,
            [randomUUID(), name, email]
        );

        const userId = userResult.insertId;

        await connection.execute(
            `INSERT INTO platform_login_accounts
             (public_id, platform_user_id, email, password_hash, email_verified_at)
             VALUES (?, ?, ?, ?, NOW())`,
            [randomUUID(), userId, email, passwordHash]
        );

        await connection.execute(
            `INSERT INTO platform_roles (code, name, description)
             VALUES ('PLATFORM_ADMIN', 'Platform Admin', 'Platform administrator')
             ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`
        );

        const [roles] = await connection.execute(
            `SELECT id FROM platform_roles
             WHERE code = 'PLATFORM_ADMIN' AND status = 1`,
        );

        if (roles.length === 0) {
            throw new Error('Active PLATFORM_ADMIN role not found.');
        }

        await connection.execute(
            `INSERT INTO platform_user_roles
             (platform_user_id, platform_role_id)
             VALUES (?, ?)`,
            [userId, roles[0].id]
        );

        await connection.commit();
        console.log('Platform Admin created successfully.');
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
        await db.end();
    }
};

createAdmin().catch(error => {
    console.error('Bootstrap failed:', error.message);
    process.exitCode = 1;
});
