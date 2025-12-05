import React from 'react';

const Badge = ({ children, type = 'default', className = '' }) => {
  let badgeClass = 'badge';
  switch (type) {
    case 'success':
      badgeClass += ' badge-success';
      break;
    case 'warning':
      badgeClass += ' badge-warning';
      break;
    case 'error':
      badgeClass += ' badge-error';
      break;
    case 'info':
      badgeClass += ' badge-info';
      break;
    case 'primary':
      badgeClass += ' badge-primary';
      break;
    case 'outline':
      badgeClass += ' badge-outline';
      break;
    // Add more types as needed
    default:
      badgeClass += ' badge-neutral';
  }
  return <div className={`${badgeClass} ${className}`}>{children}</div>;
};

export default Badge;