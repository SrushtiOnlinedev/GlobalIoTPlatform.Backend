const db = require('../config/database');

const customerRepository = require(
    '../repositories/platform/platform-customer.repository'
);

const getCustomers = async (page, pageSize) => {
    const connection = await db.getConnection();

    try {
        const result = await customerRepository.getCustomers(
            connection,
            page,
            pageSize
        );

        return {
            customers: result.customers,
            pagination: {
                page,
                pageSize,
                totalItems: result.totalItems,
                totalPages: Math.ceil(
                    result.totalItems / pageSize
                )
            }
        };
    } finally {
        connection.release();
    }
};

const getCustomerByPublicId = async (customerPublicId) => {
    const connection = await db.getConnection();

    try {
        return await customerRepository.getCustomerByPublicId(
            connection,
            customerPublicId
        );
    } finally {
        connection.release();
    }
};

const updateCustomerStatus = async (
    customerPublicId,
    status
) => {
    const connection = await db.getConnection();

    try {
        return await customerRepository.updateCustomerStatus(
            connection,
            customerPublicId,
            status
        );
    } finally {
        connection.release();
    }
};

module.exports = {
    getCustomers,
    getCustomerByPublicId,
    updateCustomerStatus
};