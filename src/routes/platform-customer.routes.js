const express = require('express');
const router = express.Router();

const customerController = require(
    '../controllers/platform-customer.controller'
);

const {
    authenticatePlatform
} = require('../middleware/platform-auth.middleware');

const {
    authorizePlatformRole
} = require('../middleware/platform-authorization.middleware');


/**
 * @swagger
 * /api/platform/customers:
 *   get:
 *     summary: Get all platform customers
 *     description: Returns a paginated list of customers, including their account type, customer status, database status, and provisioning status. Requires the PLATFORM_ADMIN role.
 *     tags:
 *       - Platform Customers
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of customers per page.
 *     responses:
 *       200:
 *         description: Customers retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 customers:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       customer_public_id:
 *                         type: string
 *                       customer_name:
 *                         type: string
 *                       customer_email:
 *                         type: string
 *                         nullable: true
 *                       customer_mobile:
 *                         type: string
 *                         nullable: true
 *                       account_type:
 *                         type: string
 *                       customer_status:
 *                         type: integer
 *                       database_status:
 *                         type: integer
 *                         nullable: true
 *                       provisioning_status:
 *                         type: string
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     pageSize:
 *                       type: integer
 *                     totalItems:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: Authentication required or Platform token is invalid.
 *       403:
 *         description: Platform role access denied.
 *       500:
 *         description: An unexpected error occurred.
 */
router.get(
    '/',
    authenticatePlatform,
    authorizePlatformRole('PLATFORM_ADMIN'),
    customerController.getCustomers
);

/**
 * @swagger
 * /api/platform/customers/{customerPublicId}:
 *   get:
 *     summary: Get platform customer details
 *     description: Returns detailed information about a customer using their public ID. Requires the PLATFORM_ADMIN role.
 *     tags:
 *       - Platform Customers
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerPublicId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Public ID of the customer.
 *     responses:
 *       200:
 *         description: Customer retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 customer:
 *                   type: object
 *                   properties:
 *                     customer_public_id:
 *                       type: string
 *                       format: uuid
 *                     customer_name:
 *                       type: string
 *                     customer_email:
 *                       type: string
 *                       nullable: true
 *                     customer_mobile:
 *                       type: string
 *                       nullable: true
 *                     address:
 *                       type: string
 *                       nullable: true
 *                     city:
 *                       type: string
 *                       nullable: true
 *                     state:
 *                       type: string
 *                       nullable: true
 *                     country:
 *                       type: string
 *                       nullable: true
 *                     pincode:
 *                       type: string
 *                       nullable: true
 *                     account_type:
 *                       type: string
 *                     customer_status:
 *                       type: integer
 *                     database_status:
 *                       type: integer
 *                       nullable: true
 *                     provisioning_status:
 *                       type: string
 *                       nullable: true
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Invalid customer public ID.
 *       401:
 *         description: Platform authentication required.
 *       403:
 *         description: Platform role access denied.
 *       404:
 *         description: Customer not found.
 *       500:
 *         description: An unexpected error occurred.
 */
router.get(
    '/:customerPublicId',
    authenticatePlatform,
    authorizePlatformRole('PLATFORM_ADMIN'),
    customerController.getCustomerByPublicId
);


/**
 * @swagger
 * /api/platform/customers/{customerPublicId}/status:
 *   patch:
 *     summary: Activate or deactivate a customer
 *     tags: [Platform Customers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerPublicId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Public ID of the customer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: integer
 *                 enum: [0, 1]
 *                 description: 1 = Active, 0 = Inactive
 *     responses:
 *       200:
 *         description: Customer status updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Platform Admin access required
 *       404:
 *         description: Customer not found
 *       500:
 *         description: Internal server error
 */
router.patch(
    '/:customerPublicId/status',
    authenticatePlatform,
    authorizePlatformRole('PLATFORM_ADMIN'),
    customerController.updateCustomerStatus
);

module.exports = router;