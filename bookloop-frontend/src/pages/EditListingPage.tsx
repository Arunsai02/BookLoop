import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import DashboardLayout from '../components/layout/DashboardLayout';
import ListingForm from '../features/listings/components/ListingForm';
import { useUpdateListing } from '../features/listings/hooks/useUpdateListing';
import { listingsApi } from '../features/listings/services/listings.api';

const EditListingPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getById(id!),
    enabled: !!id,
  });
  const { mutate, isPending } = useUpdateListing(id!);

  return (
    <DashboardLayout title="Edit Listing">
      {isLoading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : listing ? (
        <ListingForm initialData={listing} onSubmit={(payload) => mutate(payload)} isSubmitting={isPending} />
      ) : (
        <p className="text-sm text-gray-500">Listing not found.</p>
      )}
    </DashboardLayout>
  );
};

export default EditListingPage;
