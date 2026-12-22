import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from '../components/common/ProtectedRoute';

const LandingPage = lazy(() => import('../pages/LandingPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const MyListingsPage = lazy(() => import('../pages/MyListingsPage'));
const CreateListingPage = lazy(() => import('../pages/CreateListingPage'));
const EditListingPage = lazy(() => import('../pages/EditListingPage'));
const BookDetailsPage = lazy(() => import('../pages/BookDetailsPage'));
const SearchResultsPage = lazy(() => import('../pages/SearchResultsPage'));
const WishlistPage = lazy(() => import('../pages/WishlistPage'));
const MessagesPage = lazy(() => import('../pages/MessagesPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
const TransactionsPage = lazy(() => import('../pages/TransactionsPage'));
const SavedSearchesPage = lazy(() => import('../pages/SavedSearchesPage'));
const PublicProfilePage = lazy(() => import('../pages/PublicProfilePage'));

export const AppRouter = () => {
  return (
    <Suspense
      fallback={
        <main id="main-content" tabIndex={-1} role="status" className="p-8 text-center text-sm text-gray-500">
          Loading page…
        </main>
      }
    >
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route path="/books/:id" element={<BookDetailsPage />} />
        <Route path="/users/:id" element={<PublicProfilePage />} />

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/my-listings" element={<MyListingsPage />} />
          <Route path="/listings/new" element={<CreateListingPage />} />
          <Route path="/listings/:id/edit" element={<EditListingPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/saved-searches" element={<SavedSearchesPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/messages/:conversationId" element={<MessagesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};
