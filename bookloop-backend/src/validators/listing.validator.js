const { z } = require('zod');

const coverImageSchema = z.string().refine(
  (value) =>
    value === '' ||
    /^\/uploads\/covers\/[\w-]+\.(?:jpg|png|webp)$/i.test(value) ||
    /^https?:\/\//i.test(value),
  'Provide a valid image URL'
);

const bookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  author: z.string().trim().min(1, 'Author is required').max(150),
  isbn: z.string().trim().optional().default(''),
  genre: z.string().trim().min(1, 'Genre is required'),
  description: z.string().max(2000).optional().default(''),
  coverImageUrl: coverImageSchema.optional().default(''),
  images: z.array(z.string().url()).optional().default([]),
});

const listingBaseSchema = z.object({
  type: z.enum(['sell', 'exchange']),
  condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor']),
  price: z.number().min(0).optional(),
  exchangePreference: z.string().max(300).optional().default(''),
  location: z.object({
    city: z.string().min(1, 'City is required'),
    state: z.string().optional().default(''),
  }),
});

const createListingSchema = z.object({
  body: z
    .object({
      book: bookSchema,
      listing: listingBaseSchema,
    })
    .refine((data) => data.listing.type !== 'sell' || typeof data.listing.price === 'number', {
      message: 'Price is required for sell listings',
      path: ['listing', 'price'],
    }),
});

const updateListingSchema = z.object({
  body: z.object({
    book: bookSchema.partial().optional(),
    listing: listingBaseSchema.partial().optional(),
  }),
  params: z.object({
    id: z.string().min(1),
  }),
});

module.exports = { createListingSchema, updateListingSchema };
