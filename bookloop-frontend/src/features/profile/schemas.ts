import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60),
  bio: z.string().max(300, 'Bio must be under 300 characters').optional(),
  location: z.object({
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
  }),
  favoriteGenres: z.array(z.string()).max(5, 'Pick up to 5 genres'),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
