const express = require('express');

const accountTypeController = require(
    '../controllers/customer-account-upgrade-request.controller'
);

const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorization.middleware');

const router = express.Router();

/**
 * @swagger
 * /api/customer/account-types:
 *   get:
 *     summary: Get available customer account categories
 *     tags: [Customer Account]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account categories retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Customer inactive or permission denied.
 *       500:
 *         description: Unexpected server error.
 */
router.get(
    '/account-types',
    authenticate,
    authorize('CUSTOMER_MANAGE'),
    accountTypeController.getAvailableAccountTypes
);


/**
 * @swagger
 * /api/customer/account-type-change-requests:
 *   post:
 *     summary: Submit an account type change request
 *     tags: [Customer Account]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - requestedAccountTypePublicId
 *               - reason
 *             properties:
 *               requestedAccountTypePublicId:
 *                 type: string
 *                 format: uuid
 *                 example: "<account-type-public-id>"
 *               reason:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 1000
 *                 example: My individual business has now expanded.
 *     responses:
 *       201:
 *         description: Account type change request submitted.
 *       400:
 *         description: Validation failed or invalid account category.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Customer inactive or permission denied.
 *       404:
 *         description: Customer not found.
 *       409:
 *         description: Existing account type or pending request conflict.
 *       500:
 *         description: Unexpected server error.
 */
router.post(
    '/account-type-change-requests',
    authenticate,
    authorize('CUSTOMER_MANAGE'),
    accountTypeController.submitAccountTypeChangeRequest
);


/**
 * @swagger
 * /api/customer/account-type-change-requests:
 *   get:
 *     summary: Get my account type change request history
 *     tags: [Customer Account]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Request history retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Customer inactive or permission denied.
 *       500:
 *         description: Unexpected server error.
 */
router.get(
    '/account-type-change-requests',
    authenticate,
    authorize('CUSTOMER_MANAGE'),
    accountTypeController.getMyAccountTypeChangeRequests
);

module.exports = router;