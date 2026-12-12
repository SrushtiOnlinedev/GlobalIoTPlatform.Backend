const express = require('express');

const productController = require('../controllers/product.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorization.middleware');

const router = express.Router();

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create a product
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductRequest'
 *     responses:
 *       201:
 *         description: Product created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CreateProductResponse'
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *             example:
 *               message: Validation failed
 *               errors:
 *                 - field: name
 *                   message: 'Too small: expected string to have >=2 characters'
  *       401:
 *         description: Authentication required or token invalid/expired
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             examples:
 *               authenticationRequired:
 *                 value:
 *                   message: Authentication required.
 *               invalidOrExpiredToken:
 *                 value:
 *                   message: Invalid or expired token.
 *       403:
 *         description: Customer account is inactive or user does not have the required permission.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             examples:
 *               accessDenied:
 *                 summary: Insufficient permission
 *                 value:
 *                   message: Access denied.
 *               inactiveCustomer:
 *                 summary: Customer account is inactive
 *                 value:
 *                   message: Customer account is inactive or unavailable.
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: User not found.
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: An unexpected error occurred.
 */
router.post(
    '/',
    authenticate,
    authorize('PRODUCT_MANAGE'),
    productController.createProduct
);


/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: List active products
 *     description: Returns active products from the authenticated customer's database.
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Products retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductListResponse'
 *       401:
 *         description: Authentication required or token invalid.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: 'Authentication required.'
 *       403:
 *         description: Customer account is inactive or user does not have the required permission.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             examples:
 *               accessDenied:
 *                 summary: Insufficient permission
 *                 value:
 *                   message: Access denied.
 *               inactiveCustomer:
 *                 summary: Customer account is inactive
 *                 value:
 *                   message: Customer account is inactive or unavailable.
 *       404:
 *         description: User not found.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: 'User not found.'
 *       500:
 *         description: Unexpected server error.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: 'An unexpected error occurred.'
 */
router.get(
    '/',
    authenticate,
    authorize('DEVICE_MANAGE'),
    productController.getProducts
);

module.exports = router;