const upgradeRequestListDto = require(
    '../dto/platform/account-upgrade-request-list.dto'
);

const upgradeRequestService = require(
    '../services/platform-account-upgrade-request.service'
);

const {
    accountUpgradeRequestParamsDto,
    accountUpgradeRequestReviewDto
} = require(
    '../dto/platform/account-upgrade-request-review.dto'
);

const getUpgradeRequests = async (req, res) => {
    try {
        const { status, page, pageSize } =
            upgradeRequestListDto.parse(req.query);

        const result =
            await upgradeRequestService.getUpgradeRequests(
                status,
                page,
                pageSize
            );

        return res.status(200).json({
            message: 'Account upgrade requests retrieved successfully.',
            requests: result.requests,
            pagination: result.pagination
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

        console.error('Get account upgrade requests error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};

const reviewUpgradeRequest = async (req, res, action) => {
    try {
        const { requestId } =
            accountUpgradeRequestParamsDto.parse(req.params);

        const { remarks } =
            accountUpgradeRequestReviewDto.parse(req.body || {});

        const result =
            await upgradeRequestService.reviewUpgradeRequest(
                requestId,
                action,
                req.auth.platformUserPublicId,
                remarks
            );

        return res.status(200).json({
            message: action === 'APPROVE'
                ? 'Account upgrade request approved successfully.'
                : 'Account upgrade request rejected successfully.',
            request: result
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

        const statusCodes = {
            UPGRADE_REQUEST_NOT_FOUND: 404,
            UPGRADE_REQUEST_ALREADY_REVIEWED: 409,
            PLATFORM_USER_NOT_FOUND: 401,
            ACCOUNT_TYPE_CHANGED: 409,
            ACCOUNT_TYPE_INACTIVE: 409,
            UPGRADE_REQUEST_REVIEW_FAILED: 409
        };

        const statusCode = statusCodes[error.code];

        if (statusCode) {
            return res.status(statusCode).json({
                message: error.message
            });
        }

        console.error('Review account upgrade request error:', error);

        return res.status(500).json({
            message: 'An unexpected error occurred.'
        });
    }
};


const approveUpgradeRequest = async (req, res) => {
    return reviewUpgradeRequest(req, res, 'APPROVE');
};


const rejectUpgradeRequest = async (req, res) => {
    return reviewUpgradeRequest(req, res, 'REJECT');
};

module.exports = {
    getUpgradeRequests,
    approveUpgradeRequest,
    rejectUpgradeRequest
};