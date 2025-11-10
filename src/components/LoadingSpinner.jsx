import React from 'react';

const LoadingSpinner = ({ message = "Loading..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="relative">
        {/* Outer spinning ring */}
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200"></div>
        {/* Inner spinning ring */}
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent absolute top-0 left-0"></div>
      </div>
      
      <p className="mt-4 text-gray-600 text-sm font-medium">
        {message}
      </p>
    </div>
  );
};

export default LoadingSpinner;