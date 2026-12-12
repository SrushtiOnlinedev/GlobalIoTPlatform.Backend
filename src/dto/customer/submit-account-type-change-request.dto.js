const { z } = require('zod');

const submitAccountTypeChangeRequestDto = z.object({
    requestedAccountTypePublicId: z
        .string()
        .uuid(),

    reason: z
        .string()
        .trim()
        .min(10)
        .max(1000)
});

module.exports = submitAccountTypeChangeRequestDto;