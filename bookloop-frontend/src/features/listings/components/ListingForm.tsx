import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { CreateListingPayload, ListingType, Condition, Listing } from '../types';

const listingFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  isbn: z.string().optional(),
  genre: z.string().min(1, 'Genre is required'),
  description: z.string().max(2000).optional(),
  coverImageUrl: z.string().url('Provide a valid image URL').or(z.literal('')),
  type: z.enum(['sell', 'exchange']),
  condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor']),
  price: z.coerce.number().min(0).optional(),
  exchangePreference: z.string().max(300).optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().optional(),
});

export type ListingFormValues = z.infer<typeof listingFormSchema>;

const GENRES = ['fiction', 'non-fiction', 'sci-fi', 'romance', 'self-help', 'academic', 'biography'];
const CONDITIONS: Condition[] = ['new', 'like-new', 'good', 'fair', 'poor'];

interface ListingFormProps {
  initialData?: Listing;
  onSubmit: (payload: CreateListingPayload) => void;
  isSubmitting?: boolean;
}

const ListingForm = ({ initialData, onSubmit, isSubmitting }: ListingFormProps) => {
  const [activeType, setActiveType] = useState<ListingType>(initialData?.type || 'sell');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: initialData
      ? {
          title: initialData.book.title,
          author: initialData.book.author,
          isbn: initialData.book.isbn,
          genre: initialData.book.genre,
          description: initialData.book.description,
          coverImageUrl: initialData.book.coverImageUrl,
          type: initialData.type,
          condition: initialData.condition,
          price: initialData.price,
          exchangePreference: initialData.exchangePreference,
          city: initialData.location.city,
          state: initialData.location.state,
        }
      : { type: 'sell', condition: 'good' },
  });

  const submitHandler = (values: ListingFormValues) => {
    const payload: CreateListingPayload = {
      book: {
        title: values.title,
        author: values.author,
        isbn: values.isbn || '',
        genre: values.genre,
        description: values.description || '',
        coverImageUrl: values.coverImageUrl || '',
        images: [],
      },
      listing: {
        type: values.type,
        condition: values.condition,
        price: values.type === 'sell' ? values.price : undefined,
        exchangePreference: values.type === 'exchange' ? values.exchangePreference : undefined,
        location: { city: values.city, state: values.state || '' },
      },
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="max-w-2xl space-y-5">
      <div>
        <label className="block text-sm font-medium mb-1">Cover Image URL</label>
        <input
          {...register('coverImageUrl')}
          placeholder="https://res.cloudinary.com/..."
          className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
        />
        <p className="text-xs text-gray-400 mt-1">
          Paste an image URL for now — wire up the Cloudinary uploader widget for direct uploads.
        </p>
        {errors.coverImageUrl && (
          <p className="text-red-500 text-sm mt-1">{errors.coverImageUrl.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Title *</label>
          <input
            {...register('title')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Author *</label>
          <input
            {...register('author')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
          {errors.author && <p className="text-red-500 text-sm mt-1">{errors.author.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">ISBN</label>
          <input
            {...register('isbn')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Genre *</label>
          <select
            {...register('genre')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          >
            <option value="">Select genre</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </option>
            ))}
          </select>
          {errors.genre && <p className="text-red-500 text-sm mt-1">{errors.genre.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Condition *</label>
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex items-center gap-1.5 text-sm border border-gray-300 dark:border-neutral-700 rounded-full px-3 py-1.5 cursor-pointer has-[:checked]:bg-primary has-[:checked]:text-white has-[:checked]:border-primary">
              <input type="radio" value={c} {...register('condition')} className="hidden" />
              {c}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          {...register('description')}
          rows={4}
          className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Listing Type *</label>
        <div className="flex gap-2 mb-3">
          {(['sell', 'exchange'] as ListingType[]).map((t) => (
            <label
              key={t}
              className={`flex-1 text-center text-sm border rounded-lg px-3 py-2 cursor-pointer ${
                activeType === t
                  ? 'bg-primary text-white border-primary'
                  : 'border-gray-300 dark:border-neutral-700'
              }`}
            >
              <input
                type="radio"
                value={t}
                {...register('type')}
                onChange={() => setActiveType(t)}
                className="hidden"
              />
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </label>
          ))}
        </div>

        {activeType === 'sell' && (
          <div>
            <label className="block text-sm font-medium mb-1">Price (₹) *</label>
            <input
              type="number"
              {...register('price')}
              className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
            />
            {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
          </div>
        )}

        {activeType === 'exchange' && (
          <div>
            <label className="block text-sm font-medium mb-1">Exchange Preference</label>
            <input
              {...register('exchangePreference')}
              placeholder="e.g. looking for sci-fi or business books"
              className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">City *</label>
          <input
            {...register('city')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
          {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">State</label>
          <input
            {...register('state')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
        </div>
      </div>

      <button type="submit" disabled={isSubmitting} className="btn-primary">
        {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Publish Listing'}
      </button>
    </form>
  );
};

export default ListingForm;
