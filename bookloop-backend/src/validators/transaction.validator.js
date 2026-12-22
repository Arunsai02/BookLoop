const { z } = require('zod');

const fulfillmentSchema = z.object({
  method: z.enum(['pickup', 'delivery', 'book_exchange']),
  locationDetails: z.string().trim().max(400).optional().default(''),
});

const createTransactionSchema = z.object({
  body: z.object({
    listingId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    fulfillment: fulfillmentSchema,
  }),
});

const updateFulfillmentSchema = z.object({
  body: fulfillmentSchema,
  params: z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) }),
});

const transactionIdSchema = z.object({
  params: z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) }),
});

const createReviewSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(500).optional().default(''),
  }),
  params: z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) }),
});

module.exports = {
  createTransactionSchema,
  updateFulfillmentSchema,
  transactionIdSchema,
  createReviewSchema,
};
