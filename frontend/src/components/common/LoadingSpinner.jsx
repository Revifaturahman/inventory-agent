import React from 'react';

export function LoadingSpinner({ message = 'Loading data...' }) {
  return (
    <div className="spinner-wrapper">
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
}

export default LoadingSpinner;
