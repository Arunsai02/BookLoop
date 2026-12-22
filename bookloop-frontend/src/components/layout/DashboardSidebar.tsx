import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Heart, MessageCircle, User, Settings, Bookmark, ArrowRightLeft } from 'lucide-react';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/my-listings', label: 'My Listings', icon: BookOpen },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/saved-searches', label: 'Saved Searches', icon: Bookmark },
  { to: '/transactions', label: 'Transactions', icon: ArrowRightLeft },
  { to: '/messages', label: 'Messages', icon: MessageCircle },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const DashboardSidebar = () => (
  <nav className="space-y-1">
    {links.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
            isActive
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800'
          }`
        }
      >
        <Icon className="h-4 w-4" />
        {label}
      </NavLink>
    ))}
  </nav>
);

export default DashboardSidebar;
