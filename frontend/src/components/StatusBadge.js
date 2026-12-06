import React from 'react';
import { ORDER_STATUS_STYLES } from '../utils/formatters';

const StatusBadge = ({ status }) => {
  const classes =
    ORDER_STATUS_STYLES[status] ||
    'bg-stone-100 text-stone-700 border-stone-200';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classes}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
