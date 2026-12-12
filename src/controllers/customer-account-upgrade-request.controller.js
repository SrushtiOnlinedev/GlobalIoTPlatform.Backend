const submitAccountTypeChangeRequestDto = require(
    '../dto/customer/submit-account-type-change-request.dto'
);

const upgradeRequestService = require(
    '../services/customer-account-upgrade-request.service'
);

// Get available account categories
const getAvailableAccountTypes = async (req, res) => {
    try {
        const accountTypes =
            await upgradeRequestService.getAvailableAccountTypes();

        return res.status(200).json({
            accountTypes
        });
    } catch (error) {
        console.error('Get account types error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};

// Submit account-type change request
const submitAccountTypeChangeRequest = async (req, res) => {
    try {
        const data =
            submitAccountTypeChangeRequestDto.parse(req.body);

        const { customerPublicId } = req.auth;

        await upgradeRequestService.submitUpgradeRequest(
            customerPublicId,
            data.requestedAccountTypePublicId,
            data.reason
        );

        return res.status(201).json({
            message: 'Account type change request submitted successfully.'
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

        const responses = {
            CUSTOMER_NOT_FOUND: [404, 'Customer not found.'],
            ACCOUNT_TYPE_NOT_FOUND: [400, 'Invalid or inactive account type.'],
            ACCOUNT_TYPE_UNCHANGED: [409, 'Customer already has this account type.'],
            PENDING_REQUEST_EXISTS: [
                409,
                'A pending account type change request already exists.'
            ]
        };

        if (responses[error.code]) {
            const [statusCode, message] = responses[error.code];

            return res.status(statusCode).json({ message });
        }

        console.error('Submit account type change request error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};

// Get authenticated customer's request history
const getMyAccountTypeChangeRequests = async (req, res) => {
    try {
        const { customerPublicId } = req.auth;

        const requests =
            await upgradeRequestService.getMyUpgradeRequests(
                customerPublicId
            );

        return res.status(200).json({
            requests
        });
    } catch (error) {
        console.error('Get account type change requests error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};

module.exports = {
    getAvailableAccountTypes,
    submitAccountTypeChangeRequest,
    getMyAccountTypeChangeRequests
};