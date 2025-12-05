import React from 'react';

const LoadingSpinner = ({ size = 'lg', message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <span className={`loading loading-spinner loading-${size}`}></span>
      <p className="mt-2 text-base-content text-sm">{message}</p>
    </div>
  );
};

export default LoadingSpinner;