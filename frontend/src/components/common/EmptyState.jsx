import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({
  title = 'No data available',
  description = 'There are no records to display at the moment.',
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Inbox size={32} />
      </div>
      <h4 className="empty-state-title">{title}</h4>
      <p className="empty-state-description">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}

export default EmptyState;
