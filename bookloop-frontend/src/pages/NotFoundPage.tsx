import { Link } from 'react-router-dom';
import { BookX } from 'lucide-react';

const NotFoundPage = () => (
  <main id="main-content" tabIndex={-1} className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
    <BookX className="h-14 w-14 text-primary" />
    <h1 className="text-2xl font-serif font-semibold">Page not found</h1>
    <p className="text-sm text-gray-500 max-w-sm">
      This page seems to have wandered off, like a book lent out and never returned.
    </p>
    <Link to="/" className="btn-primary">Back to Home</Link>
  </main>
);

export default NotFoundPage;
