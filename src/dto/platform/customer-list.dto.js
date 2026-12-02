const { z } = require('zod');

const customerListDto = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20)
});

module.exports = customerListDto;