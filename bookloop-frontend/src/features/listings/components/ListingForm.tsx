import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ChangeEvent, useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { CreateListingPayload, ListingType, Condition, Listing } from '../types';
import { listingsApi } from '../services/listings.api';
import { resolveMediaUrl } from '../../../lib/media';

const listingFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  isbn: z.string().optional(),
  genre: z.string().min(1, 'Genre is required'),
  description: z.string().max(2000).optional(),
  coverImageUrl: z.string().refine(
    (value) =>
      value === '' ||
      /^\/uploads\/covers\/[\w-]+\.(?:jpg|png|webp)$/i.test(value) ||
      /^https?:\/\//i.test(value),
    'Provide a valid image URL'
  ),
  type: z.enum(['sell', 'exchange']),
  condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor']),
  price: z.coerce.number().min(0).optional(),
  exchangePreference: z.string().max(300).optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().optional(),
});

export type ListingFormValues = z.output<typeof listingFormSchema>;
type ListingFormInput = z.input<typeof listingFormSchema>;

const GENRES = ['fiction', 'non-fiction', 'sci-fi', 'romance', 'self-help', 'academic', 'biography'];
const CONDITIONS: Condition[] = ['new', 'like-new', 'good', 'fair', 'poor'];

interface ListingFormProps {
  initialData?: Listing;
  onSubmit: (payload: CreateListingPayload) => void;
  isSubmitting?: boolean;
}

const ListingForm = ({ initialData, onSubmit, isSubmitting }: ListingFormProps) => {
  const initialListingType: ListingType =
    initialData?.type === 'exchange' ? 'exchange' : 'sell';
  const [activeType, setActiveType] = useState<ListingType>(initialListingType);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ListingFormInput, unknown, ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: initialData
      ? {
          title: initialData.book.title,
          author: initialData.book.author,
          isbn: initialData.book.isbn,
          genre: initialData.book.genre,
          description: initialData.book.description,
          coverImageUrl: initialData.book.coverImageUrl,
          type: initialListingType,
          condition: initialData.condition,
          price: initialData.price,
          exchangePreference: initialData.exchangePreference,
          city: initialData.location.city,
          state: initialData.location.state,
        }
      : { type: 'sell', condition: 'good' },
  });

  const coverImageUrl = watch('coverImageUrl');

  useEffect(
    () => () => {
      if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl]
  );

  const handleCoverUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setUploadError('Choose a JPEG, PNG, or WEBP image no larger than 5 MB.');
      return;
    }

    setUploadError('');
    setPreviewUrl(URL.createObjectURL(file));
    setIsUploading(true);
    try {
      const uploadedUrl = await listingsApi.uploadCover(file);
      setValue('coverImageUrl', uploadedUrl, { shouldDirty: true, shouldValidate: true });
      setPreviewUrl('');
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setUploadError(message || 'Image upload failed. Check your connection and try again.');
    } finally {
      setIsUploading(false);
    }
  };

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

  if (initialData?.type === 'rent') {
    return (
      <p role="alert" className="text-sm text-gray-500">
        Rental listings can be viewed and requested, but editing rental terms is not supported yet.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="max-w-2xl space-y-5">
      <div>
        <label htmlFor="cover-image-file" className="block text-sm font-medium mb-1">
          Upload cover image (optional)
        </label>
        <input
          id="cover-image-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleCoverUpload}
          disabled={isUploading}
          aria-describedby="cover-image-help"
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-neutral-700"
        />
        <p id="cover-image-help" className="text-xs text-gray-500 mt-1">
          JPEG, PNG, or WEBP; maximum 5 MB. You can also provide an image URL below.
        </p>
        {(previewUrl || coverImageUrl) && (
          <img
            src={resolveMediaUrl(previewUrl || coverImageUrl)}
            alt="Book cover preview"
            className="mt-3 h-36 w-24 rounded object-cover"
          />
        )}
        <label htmlFor="cover-image-url" className="mt-3 block text-sm font-medium mb-1">
          Or use an image URL
        </label>
        <input
          id="cover-image-url"
          {...register('coverImageUrl', { onChange: () => setPreviewUrl('') })}
          placeholder="https://..."
          aria-invalid={Boolean(errors.coverImageUrl)}
          className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
        />
        {isUploading && <p role="status" className="mt-1 text-sm text-gray-500">Uploading cover image…</p>}
        {uploadError && <p role="alert" className="mt-1 text-sm text-red-600">{uploadError}</p>}
        {errors.coverImageUrl && (
          <p role="alert" className="text-red-500 text-sm mt-1">{errors.coverImageUrl.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="book-title" className="block text-sm font-medium mb-1">Title *</label>
          <input
            id="book-title"
            {...register('title')}
            aria-invalid={Boolean(errors.title)}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <label htmlFor="book-author" className="block text-sm font-medium mb-1">Author *</label>
          <input
            id="book-author"
            {...register('author')}
            aria-invalid={Boolean(errors.author)}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
          {errors.author && <p className="text-red-500 text-sm mt-1">{errors.author.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="book-isbn" className="block text-sm font-medium mb-1">ISBN</label>
          <input
            id="book-isbn"
            {...register('isbn')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
        </div>
        <div>
          <label htmlFor="book-genre" className="block text-sm font-medium mb-1">Genre *</label>
          <select
            id="book-genre"
            {...register('genre')}
            aria-invalid={Boolean(errors.genre)}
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
        <fieldset>
          <legend className="block text-sm font-medium mb-1">Condition *</legend>
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex items-center gap-1.5 text-sm border border-gray-300 dark:border-neutral-700 rounded-full px-3 py-1.5 cursor-pointer has-[:checked]:bg-primary has-[:checked]:text-white has-[:checked]:border-primary focus-within:ring-2 focus-within:ring-primary">
              <input type="radio" value={c} {...register('condition')} className="sr-only" />
              {c}
            </label>
          ))}
        </div>
        </fieldset>
      </div>

      <div>
        <label htmlFor="book-description" className="block text-sm font-medium mb-1">Description</label>
        <textarea
          id="book-description"
          {...register('description')}
          rows={4}
          className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
        />
      </div>

      <div>
        <fieldset>
          <legend className="block text-sm font-medium mb-2">Listing Type *</legend>
        <div className="mb-3 flex flex-col gap-2 sm:flex-row">
          {(['sell', 'exchange'] as ListingType[]).map((t) => (
            <label
              key={t}
              className={`flex-1 text-center text-sm border rounded-lg px-3 py-2 cursor-pointer focus-within:ring-2 focus-within:ring-primary ${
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
                className="sr-only"
              />
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </label>
          ))}
        </div>
        </fieldset>

        {activeType === 'sell' && (
          <div>
            <label htmlFor="listing-price" className="block text-sm font-medium mb-1">Price (₹) *</label>
            <input
              id="listing-price"
              type="number"
              {...register('price')}
              aria-invalid={Boolean(errors.price)}
              className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
            />
            {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
          </div>
        )}

        {activeType === 'exchange' && (
          <div>
            <label htmlFor="exchange-preference" className="block text-sm font-medium mb-1">Exchange Preference</label>
            <input
              id="exchange-preference"
              {...register('exchangePreference')}
              placeholder="e.g. looking for sci-fi or business books"
              className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="listing-city" className="block text-sm font-medium mb-1">City *</label>
          <input
            id="listing-city"
            {...register('city')}
            aria-invalid={Boolean(errors.city)}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
          {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
        </div>
        <div>
          <label htmlFor="listing-state" className="block text-sm font-medium mb-1">State</label>
          <input
            id="listing-state"
            {...register('state')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
        </div>
      </div>

      <button type="submit" disabled={isSubmitting || isUploading} className="btn-primary w-full sm:w-auto">
        {isUploading ? 'Uploading image…' : isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Publish Listing'}
      </button>
    </form>
  );
};

export default ListingForm;
