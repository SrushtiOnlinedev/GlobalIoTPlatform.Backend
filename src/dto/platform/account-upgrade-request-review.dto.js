const { z } = require('zod');

const accountUpgradeRequestParamsDto = z.object({
    requestId: z.string().regex(
        /^[1-9]\d*$/,
        'Request ID must be a positive integer.'
    )
});

const accountUpgradeRequestReviewDto = z.object({
    remarks: z.string().trim().max(1000).optional()
});

module.exports = {
    accountUpgradeRequestParamsDto,
    accountUpgradeRequestReviewDto
};