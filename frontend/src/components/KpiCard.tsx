import { FC } from 'react';
import { clsx } from 'clsx';

interface KpiCardProps {
  label: string;
  value: string | number;
  variant: 'blue' | 'green' | 'purple' | 'orange';
  icon: React.ReactNode;
}

export const KpiCard: FC<KpiCardProps> = ({ label, value, variant, icon }) => {
  return (
    <div className={clsx(
      'kpi-card',
      variant === 'blue' && 'kpi-blue',
      variant === 'green' && 'kpi-green',
      variant === 'purple' && 'kpi-purple',
      variant === 'orange' && 'kpi-orange'
    )}>
      <div className="kpi-icon">
        {icon}
      </div>
      <div className="kpi-info">
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
      </div>
    </div>
  );
};
