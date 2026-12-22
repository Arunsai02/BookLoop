import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import LoginForm from '../features/auth/components/LoginForm';

const LoginPage = () => (
  <main id="main-content" tabIndex={-1} className="min-h-screen flex flex-col items-center justify-center px-4 bg-secondary dark:bg-surface-dark">
    <Link to="/" className="flex items-center gap-2 font-serif font-bold text-xl text-primary mb-8">
      <BookOpen className="h-6 w-6" /> BookLoop
    </Link>
    <div className="card p-8 w-full max-w-sm">
      <h1 className="text-lg font-semibold mb-6 text-center">Welcome back</h1>
      <LoginForm />
    </div>
  </main>
);

export default LoginPage;
