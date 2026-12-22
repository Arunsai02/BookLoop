const { z } = require('zod');

const criteriaSchema = z.object({
  search: z.string().trim().max(200).optional().default(''),
  genre: z.string().trim().max(80).optional().default(''),
  type: z.enum(['sell', 'exchange']).optional(),
  condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor']).optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  city: z.string().trim().max(100).optional().default(''),
});

const createSavedSearchSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(80),
    criteria: criteriaSchema,
  }),
});

module.exports = { createSavedSearchSchema };
