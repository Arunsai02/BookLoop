import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
  isLoading?: boolean;
}

const StatCard = ({ icon: Icon, label, value, isLoading }: StatCardProps) => (
  <div className="card p-4 flex items-center gap-3">
    <div className="p-2.5 rounded-full bg-primary/10 text-primary">
      <Icon className="h-5 w-5" />
    </div>
    <div>
      {isLoading ? (
        <div className="h-6 w-10 bg-gray-200 dark:bg-neutral-800 rounded animate-pulse" />
      ) : (
        <p className="text-xl font-semibold">{value}</p>
      )}
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  </div>
);

export default StatCard;
