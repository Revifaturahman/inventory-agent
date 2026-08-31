import React from 'react';

export function StatCard({ label, value, icon, color = 'blue' }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon-wrapper ${color}`}>{icon}</div>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
}

export default StatCard;
