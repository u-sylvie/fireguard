import React from 'react';
import type { ExtinguisherStatus, AccountStatus } from '../../types';

interface StatusBadgeProps {
  status: ExtinguisherStatus | AccountStatus | string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config: Record<string, { label: string; className: string }> = {
    ACTIVE: { label: 'Active', className: 'badge-active' },
    EXPIRING_SOON: { label: 'Expiring Soon', className: 'badge-expiring' },
    EXPIRED: { label: 'Expired', className: 'badge-expired' },
    INACTIVE: { label: 'Inactive', className: 'badge-inactive' },
    SUSPENDED: { label: 'Suspended', className: 'badge-expired' },
  };

  const { label, className } = config[status] || { label: status, className: 'badge-inactive' };

  return <span className={className}>{label}</span>;
};

export default StatusBadge;
