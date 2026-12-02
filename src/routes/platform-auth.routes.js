const express = require('express');

const platformAuthController = require(
    '../controllers/platform-auth.controller'
);

const {
    authenticatePlatform
} = require('../middleware/platform-auth.middleware');

const {
    authorizePlatformRole
} = require('../middleware/platform-authorization.middleware');

const router = express.Router();

/**
 * @swagger
 * /api/platform/auth/login:
 *   post:
 *     summary: Login as Platform Admin
 *     tags:
 *       - Platform Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@example.com
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Platform login successful.
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: Invalid credentials.
 */
router.post('/login', platformAuthController.login);


/**
 * @swagger
 * /api/platform/auth/me:
 *   get:
 *     summary: Get current authenticated Platform Admin
 *     description: Returns the authenticated Platform Admin profile. Requires the PLATFORM_ADMIN role.
 *     tags:
 *       - Platform Authentication
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Platform user retrieved successfully.
 *       401:
 *         description: Invalid, expired, or missing platform token.
 *       404:
 *         description: Platform user not found.
 *       500:
 *         description: Unexpected server error.
 */
router.get(
    '/me',
    authenticatePlatform,
    platformAuthController.getCurrentUser
);

module.exports = router;