import { ReactNode } from 'react';
import Navbar from './Navbar';
import DashboardSidebar from './DashboardSidebar';

interface DashboardLayoutProps {
  title: string;
  children: ReactNode;
  headerAction?: ReactNode;
}

const DashboardLayout = ({ title, children, headerAction }: DashboardLayoutProps) => {
  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        <div className="hidden lg:block w-56 flex-shrink-0">
          <DashboardSidebar />
        </div>
        <main id="main-content" tabIndex={-1} className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-serif font-semibold">{title}</h1>
            {headerAction}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
