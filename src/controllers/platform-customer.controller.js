const { z } = require('zod');
const customerListDto = require(
    '../dto/platform/customer-list.dto'
);

const customerService = require(
    '../services/platform-customer.service'
);

const getCustomers = async (req, res) => {
    try {
        const { page, pageSize } = customerListDto.parse(
            req.query
        );

        const result = await customerService.getCustomers(
            page,
            pageSize
        );

        return res.status(200).json({
            message: 'Customers retrieved successfully.',
            customers: result.customers,
            pagination: result.pagination
        });
    } catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({
                message: 'Validation failed',
                errors: error.issues.map(issue => ({
                    field: issue.path.join('.'),
                    message: issue.message
                }))
            });
        }

        console.error('Get platform customers error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};

const getCustomerByPublicId = async (req, res) => {
    try {
        const { customerPublicId } = z.object({
            customerPublicId: z.string().uuid()
        }).parse(req.params);

        const customer = await customerService.getCustomerByPublicId(
            customerPublicId
        );

        if (!customer) {
            return res.status(404).json({
                message: 'Customer not found.'
            });
        }

        return res.status(200).json({
            message: 'Customer retrieved successfully.',
            customer
        });
    } catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({
                message: 'Validation failed.',
                errors: error.issues.map(issue => ({
                    field: issue.path.join('.'),
                    message: issue.message
                }))
            });
        }

        console.error('Get platform customer details error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};

module.exports = {
    getCustomers,
    getCustomerByPublicId
};