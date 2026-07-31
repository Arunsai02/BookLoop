import { useNavigate } from 'react-router-dom';
import { Moon, Sun, LogOut, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/layout/DashboardLayout';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../features/auth/hooks/useAuth';
import api from '../lib/axios';

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await clearSession();
    navigate('/');
  };

  const handleDeleteAccount = async () => {
    if (!confirm('This will permanently delete your account. Continue?')) return;
    try {
      await api.delete('/users/me');
      await clearSession();
      toast.success('Account deleted');
      navigate('/');
    } catch {
      toast.error('Failed to delete account');
    }
  };

  return (
    <DashboardLayout title="Settings">
      <div className="max-w-lg space-y-6">
        <div className="card p-4">
          <h3 className="font-medium text-sm mb-1">Account</h3>
          <p className="text-sm text-gray-500 mb-3">{user?.email}</p>
        </div>

        <div className="card p-4 flex items-center justify-between">
          <div>
            <h3 className="font-medium text-sm">Appearance</h3>
            <p className="text-xs text-gray-500">Toggle light or dark mode</p>
          </div>
          <button
            onClick={toggleTheme}
            className="p-2 border border-gray-300 dark:border-neutral-700 rounded-full"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>

        <div className="card p-4 flex items-center justify-between">
          <div>
            <h3 className="font-medium text-sm">Log out</h3>
            <p className="text-xs text-gray-500">Sign out of your account on this device</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm border border-gray-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 hover:border-primary"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>

        <div className="card p-4 flex items-center justify-between border-red-200 dark:border-red-900/40">
          <div>
            <h3 className="font-medium text-sm text-red-500">Delete Account</h3>
            <p className="text-xs text-gray-500">Permanently remove your account and listings</p>
          </div>
          <button
            onClick={handleDeleteAccount}
            className="flex items-center gap-1.5 text-sm border border-red-300 text-red-500 rounded-lg px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
