import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import { FulfillmentMethod, MarketplaceTransaction } from '../features/transactions/types';
import { useMyTransactions, useTransactionActions } from '../features/transactions/hooks/useTransactions';
import DashboardLayout from '../components/layout/DashboardLayout';
import EmptyState from '../components/common/EmptyState';
import { ArrowRightLeft, Star } from 'lucide-react';
import { resolveMediaUrl } from '../lib/media';

const fulfillmentLabels: Record<FulfillmentMethod, string> = {
  pickup: 'Public pickup',
  delivery: 'Delivery',
  book_exchange: 'Book exchange',
};

const statusLabels = {
  requested: 'Requested',
  accepted: 'Accepted',
  completed: 'Completed',
  declined: 'Closed',
};

const ReviewForm = ({
  onSubmit,
  isPending,
}: {
  onSubmit: (rating: number, comment: string) => void;
  isPending: boolean;
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(rating, comment);
  };

  return (
    <form onSubmit={submit} className="mt-4 border-t border-gray-100 pt-4 dark:border-neutral-800">
      <fieldset className="mb-3">
        <legend className="mb-2 text-sm font-medium">Review your transaction partner</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="rounded p-1 focus-within:ring-2 focus-within:ring-primary">
              <input
                type="radio"
                name="review-rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="sr-only"
              />
              <Star
                aria-hidden="true"
                className={`h-5 w-5 ${value <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
              />
              <span className="sr-only">{value} star{value === 1 ? '' : 's'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="review-comment" className="mb-1 block text-sm font-medium">
        Optional review comment
      </label>
      <textarea
        id="review-comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={500}
        rows={3}
        placeholder="Share a helpful note about the exchange (optional)"
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
      />
      <button type="submit" disabled={isPending} className="btn-primary mt-3 text-sm">
        Submit review
      </button>
    </form>
  );
};

const TransactionCard = ({
  transaction,
  currentUserId,
  actions,
}: {
  transaction: MarketplaceTransaction;
  currentUserId: string;
  actions: ReturnType<typeof useTransactionActions>;
}) => {
  const [method, setMethod] = useState(transaction.fulfillment.method);
  const [locationDetails, setLocationDetails] = useState(transaction.fulfillment.locationDetails);
  const isSeller = transaction.seller._id === currentUserId;
  const otherUser = isSeller ? transaction.requester : transaction.seller;
  const hasConfirmed = transaction.completionConfirmations.includes(currentUserId);

  useEffect(() => {
    setMethod(transaction.fulfillment.method);
    setLocationDetails(transaction.fulfillment.locationDetails);
  }, [transaction.fulfillment.method, transaction.fulfillment.locationDetails]);

  const saveFulfillment = (event: FormEvent) => {
    event.preventDefault();
    actions.updateFulfillment.mutate({
      id: transaction._id,
      method,
      locationDetails,
    });
  };

  return (
    <article className="card p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <img
          src={resolveMediaUrl(transaction.listing.book.coverImageUrl) || '/placeholder-book.png'}
          alt=""
          className="h-28 w-20 rounded object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <Link to={`/books/${transaction.listing._id}`} className="font-serif font-semibold hover:text-primary">
                {transaction.listing.book.title}
              </Link>
              <p className="text-sm text-gray-500">{transaction.listing.book.author}</p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {statusLabels[transaction.status]}
            </span>
          </div>

          <p className="mt-2 text-sm">
            {isSeller ? 'Requested by ' : 'Seller: '}
            <Link to={`/users/${otherUser._id}`} className="font-medium text-primary hover:underline">
              {otherUser.name}
            </Link>
          </p>

          <form onSubmit={saveFulfillment} className="mt-4 grid gap-3 sm:grid-cols-[180px_1fr_auto]">
            <label className="text-sm">
              <span className="mb-1 block font-medium">Arrangement</span>
              <select
                value={method}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value === 'pickup' || value === 'delivery' || value === 'book_exchange') {
                    setMethod(value);
                  }
                }}
                disabled={transaction.status === 'completed' || transaction.status === 'declined'}
                className="w-full rounded-lg border border-gray-300 px-2 py-2 dark:border-neutral-700 dark:bg-neutral-800"
              >
                {Object.entries(fulfillmentLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Private location / instructions</span>
              <input
                value={locationDetails}
                onChange={(event) => setLocationDetails(event.target.value)}
                maxLength={400}
                disabled={transaction.status === 'completed' || transaction.status === 'declined'}
                placeholder="Agree on a safe public place or delivery instructions"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-800"
              />
            </label>
            {transaction.status !== 'completed' && transaction.status !== 'declined' && (
              <button type="submit" disabled={actions.updateFulfillment.isPending} className="self-end rounded-lg border border-gray-300 px-3 py-2 text-sm hover:border-primary dark:border-neutral-700">
                Save details
              </button>
            )}
          </form>
          <p className="mt-1 text-xs text-gray-500">
            These details are visible only to you and the other participant. Don’t share your home address.
          </p>

          {transaction.status === 'requested' && isSeller && (
            <button
              type="button"
              onClick={() => actions.accept.mutate(transaction._id)}
              disabled={actions.accept.isPending}
              className="btn-primary mt-4 text-sm"
            >
              Accept request
            </button>
          )}
          {transaction.status === 'requested' && !isSeller && (
            <p className="mt-4 text-sm text-gray-500">Waiting for the seller to respond.</p>
          )}
          {transaction.status === 'declined' && (
            <p className="mt-4 text-sm text-gray-500">Another request for this listing was accepted.</p>
          )}
          {transaction.status === 'accepted' && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => actions.confirmCompletion.mutate(transaction._id)}
                disabled={hasConfirmed || actions.confirmCompletion.isPending}
                className="btn-primary text-sm disabled:opacity-60"
              >
                {hasConfirmed ? 'Completion confirmed' : 'Confirm book received / exchanged'}
              </button>
              {hasConfirmed && <p className="mt-2 text-xs text-gray-500">Waiting for the other participant to confirm.</p>}
            </div>
          )}
          {transaction.status === 'completed' && !transaction.myReview && (
            <ReviewForm
              isPending={actions.review.isPending}
              onSubmit={(rating, comment) =>
                actions.review.mutate({ id: transaction._id, rating, comment })
              }
            />
          )}
          {transaction.status === 'completed' && transaction.myReview && (
            <p className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-500 dark:border-neutral-800">
              Your {transaction.myReview.rating}-star review has been submitted.
            </p>
          )}
        </div>
      </div>
    </article>
  );
};

const TransactionsPage = () => {
  const { user } = useAuth();
  const { data: transactions, isLoading, isError } = useMyTransactions();
  const actions = useTransactionActions();

  return (
    <DashboardLayout title="Transactions">
      {isLoading ? (
        <p className="text-sm text-gray-500">Loading transactions...</p>
      ) : isError ? (
        <p role="alert" className="text-sm text-red-500">Transactions couldn’t be loaded. Please try again.</p>
      ) : !transactions?.length ? (
        <EmptyState
          icon={ArrowRightLeft}
          title="No transactions yet"
          description="Request a book from its listing page to start a transaction."
          action={<Link to="/search" className="btn-primary text-sm">Browse books</Link>}
        />
      ) : (
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <TransactionCard
              key={transaction._id}
              transaction={transaction}
              currentUserId={user!.id}
              actions={actions}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default TransactionsPage;
