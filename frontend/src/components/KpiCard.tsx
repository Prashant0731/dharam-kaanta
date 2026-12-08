import { FC } from 'react';
import { clsx } from 'clsx';

interface KpiCardProps {
  label: string;
  value: string | number;
  variant: 'blue' | 'green' | 'purple' | 'orange';
  icon: React.ReactNode;
}

const variantStyles = {
  blue: 'bg-gradient-to-br from-blue-600 to-blue-800',
  green: 'bg-gradient-to-br from-green-600 to-green-800',
  purple: 'bg-gradient-to-br from-purple-600 to-purple-800',
  orange: 'bg-gradient-to-br from-orange-500 to-orange-700',
};

export const KpiCard: FC<KpiCardProps> = ({ label, value, variant, icon }) => {
  return (
    <div className={clsx(
      'rounded-xl p-4 text-white flex items-center gap-4 shadow-lg relative overflow-hidden',
      variantStyles[variant]
    )}>
      <div className="absolute right-[-18px] top-[-18px] w-21 h-21 bg-white/10 rounded-full pointer-events-none" />
      <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 relative z-10">
        {icon}
      </div>
      <div className="flex-1 text-center min-w-0 relative z-10">
        <div className="text-sm font-semibold opacity-95">{label}</div>
        <div className="text-3xl font-black leading-tight mt-1">{value}</div>
      </div>
    </div>
  );
};
