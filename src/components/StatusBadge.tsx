import React from 'react';

interface ServiceStatusBadgeProps {
  status: 'active' | 'inactive' | 'maintenance' | 'error';
}

export function ServiceStatusBadge({ status }: ServiceStatusBadgeProps) {
  const statusConfig = {
    active: { bg: 'bg-green-100', text: 'text-green-800', label: 'Active' },
    inactive: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Inactive' },
    maintenance: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Maintenance' },
    error: { bg: 'bg-red-100', text: 'text-red-800', label: 'Error' },
  };

  const config = statusConfig[status];

  return (
    <span className={`${config.bg} ${config.text} text-[10px] font-semibold px-2 py-1 rounded-full`}>
      {config.label}
    </span>
  );
}
