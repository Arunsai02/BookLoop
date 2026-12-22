import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Sun, Moon, BookOpen } from 'lucide-react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import SearchBar from '../../features/search/components/SearchBar';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, clearSession } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await clearSession();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-surface-dark/90 backdrop-blur border-b border-gray-100 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-serif font-bold text-lg text-primary flex-shrink-0">
          <BookOpen className="h-5 w-5" />
          BookLoop
        </Link>

        <div className="hidden md:flex items-center gap-5">
          <nav aria-label="Main navigation" className="flex items-center gap-4">
            <Link to="/search" className="text-sm font-medium hover:text-primary">
              Browse
            </Link>
            <Link to="/my-listings" className="text-sm font-medium hover:text-primary">
              My Listings
            </Link>
            <Link to="/listings/new" className="btn-primary text-sm">
              Sell a Book
            </Link>
          </nav>

          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full"
              aria-label="Toggle dark mode"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            {user ? (
              <>
                <NotificationBell />
                <Link to="/dashboard" className="flex items-center gap-2">
                  <img
                    src={user.avatarUrl || '/placeholder-avatar.png'}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                </Link>
                <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-primary">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          className="md:hidden p-2"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="md:hidden px-4 pb-4 space-y-3 border-t border-gray-100 dark:border-neutral-800 pt-3">
          <SearchBar />
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            <Link to="/search" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Browse
            </Link>
            <Link to="/my-listings" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              My Listings
            </Link>
            <Link to="/listings/new" onClick={() => setMobileOpen(false)} className="btn-primary text-sm text-center">
              Sell a Book
            </Link>
          </nav>
          <div className="flex items-center justify-between">
            <button onClick={toggleTheme} className="text-sm flex items-center gap-2">
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} Toggle theme
            </button>
          </div>
          {user ? (
            <div className="flex flex-col gap-2">
              <Link to="/dashboard" className="text-sm">Dashboard</Link>
              <button onClick={handleLogout} className="text-sm text-left text-red-500">Logout</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="text-sm font-medium">Login</Link>
              <Link to="/register" className="btn-primary text-sm">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
