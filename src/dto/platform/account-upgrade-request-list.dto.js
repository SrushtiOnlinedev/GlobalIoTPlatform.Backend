const { z } = require('zod');

const upgradeRequestListDto = z.object({
    status: z.enum([
        'PENDING',
        'APPROVED',
        'REJECTED'
    ]).optional(),

    page: z.coerce.number().int().min(1).default(1),

    pageSize: z.coerce.number().int().min(1).max(100).default(20)
});

module.exports = upgradeRequestListDto;