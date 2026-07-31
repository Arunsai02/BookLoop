import DashboardLayout from '../components/layout/DashboardLayout';
import ListingForm from '../features/listings/components/ListingForm';
import { useCreateListing } from '../features/listings/hooks/useCreateListing';

const CreateListingPage = () => {
  const { mutate, isPending } = useCreateListing();

  return (
    <DashboardLayout title="Create a Listing">
      <ListingForm onSubmit={(payload) => mutate(payload)} isSubmitting={isPending} />
    </DashboardLayout>
  );
};

export default CreateListingPage;
