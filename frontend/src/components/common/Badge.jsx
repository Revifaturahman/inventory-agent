import React from 'react';

export function Badge({ status, text, type }) {
  const normalized = (status || type || text || '').toUpperCase();

  let badgeClass = 'badge-draft';
  let label = text || status;

  if (normalized === 'COMPLETED' || normalized === 'CONFIRMED' || normalized === 'NORMAL') {
    badgeClass = 'badge-completed';
  } else if (normalized === 'LOW STOCK' || normalized === 'LOW_STOCK' || normalized === 'WARNING') {
    badgeClass = 'badge-low-stock';
  } else if (normalized === 'CANCELLED' || normalized === 'DANGER') {
    badgeClass = 'badge-cancelled';
  } else if (normalized === 'PRIMARY') {
    badgeClass = 'badge-primary';
  } else if (normalized === 'DRAFT') {
    badgeClass = 'badge-draft';
  }

  return <span className={`badge ${badgeClass}`}>{label}</span>;
}

export default Badge;
