import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useUpdateProfile } from '../features/profile/hooks/useUpdateProfile';
import { profileSchema, ProfileFormValues } from '../features/profile/schemas';
import DashboardLayout from '../components/layout/DashboardLayout';

const GENRE_OPTIONS = ['fiction', 'non-fiction', 'sci-fi', 'romance', 'self-help', 'academic', 'biography'];

const ProfilePage = () => {
  const { user } = useAuth();
  const { mutate, isPending } = useUpdateProfile();

  const { register, control, handleSubmit, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      bio: '',
      location: { city: '', state: '', country: '' },
      favoriteGenres: [],
    },
  });

  return (
    <DashboardLayout title="Edit Profile">
      <form onSubmit={handleSubmit((values) => mutate(values))} className="max-w-lg space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            {...register('name')}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Bio</label>
          <textarea
            {...register('bio')}
            rows={3}
            className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
          />
          {errors.bio && <p className="text-red-500 text-sm mt-1">{errors.bio.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <input
              {...register('location.city')}
              className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">State</label>
            <input
              {...register('location.state')}
              className="w-full rounded-lg border border-gray-300 dark:border-neutral-700 px-3 py-2 dark:bg-neutral-800"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Favorite Genres</label>
          <Controller
            control={control}
            name="favoriteGenres"
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {GENRE_OPTIONS.map((genre) => {
                  const selected = field.value.includes(genre);
                  return (
                    <button
                      type="button"
                      key={genre}
                      onClick={() =>
                        field.onChange(
                          selected
                            ? field.value.filter((g) => g !== genre)
                            : [...field.value, genre]
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                        selected
                          ? 'bg-primary text-white border-primary'
                          : 'border-gray-300 dark:border-neutral-700 text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            )}
          />
          {errors.favoriteGenres && (
            <p className="text-red-500 text-sm mt-1">{errors.favoriteGenres.message}</p>
          )}
        </div>

        <button type="submit" disabled={isPending} className="btn-primary">
          {isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </DashboardLayout>
  );
};

export default ProfilePage;
