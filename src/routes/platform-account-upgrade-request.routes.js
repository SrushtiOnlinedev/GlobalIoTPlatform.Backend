const express = require('express');
const router = express.Router();

const upgradeRequestController = require(
    '../controllers/platform-account-upgrade-request.controller'
);

const {
    authenticatePlatform
} = require('../middleware/platform-auth.middleware');

const {
    authorizePlatformRole
} = require('../middleware/platform-authorization.middleware');


/**
 * @swagger
 * /api/platform/account-upgrade-requests:
 *   get:
 *     summary: Get customer account upgrade requests
 *     tags:
 *       - Platform Account Upgrade Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED]
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *     responses:
 *       200:
 *         description: Account upgrade requests retrieved successfully.
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: Platform authentication required.
 *       403:
 *         description: Access denied.
 */
router.get(
    '/',
    authenticatePlatform,
    authorizePlatformRole('PLATFORM_ADMIN'),
    upgradeRequestController.getUpgradeRequests
);


/**
 * @swagger
 * /api/platform/account-upgrade-requests/{requestId}/approve:
 *   post:
 *     summary: Approve an account upgrade request
 *     tags: [Platform Account Upgrade Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[1-9]\d*$'
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               remarks:
 *                 type: string
 *                 maxLength: 1000
 *     responses:
 *       200:
 *         description: Request approved
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied
 *       404:
 *         description: Request not found
 *       409:
 *         description: Request cannot be approved
 *       500:
 *         description: Unexpected error
 */
router.post(
    '/:requestId/approve',
    authenticatePlatform,
    authorizePlatformRole('PLATFORM_ADMIN'),
    upgradeRequestController.approveUpgradeRequest
);


/**
 * @swagger
 * /api/platform/account-upgrade-requests/{requestId}/reject:
 *   post:
 *     summary: Reject an account upgrade request
 *     tags: [Platform Account Upgrade Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[1-9]\d*$'
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               remarks:
 *                 type: string
 *                 maxLength: 1000
 *     responses:
 *       200:
 *         description: Request rejected
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied
 *       404:
 *         description: Request not found
 *       409:
 *         description: Request cannot be rejected
 *       500:
 *         description: Unexpected error
 */
router.post(
    '/:requestId/reject',
    authenticatePlatform,
    authorizePlatformRole('PLATFORM_ADMIN'),
    upgradeRequestController.rejectUpgradeRequest
);

module.exports = router;