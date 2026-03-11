import React from 'react';

const OfflinePage = () => {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-100 p-4">
      {/* Icon */}
      <div className="mb-6 rounded-full bg-red-100 p-6">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24" 
          strokeWidth={1.5} 
          stroke="currentColor" 
          className="h-16 w-16 text-red-500"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.828 10.828a4.001 4.001 0 015.656 5.656M12 8a6 6 0 013.385 1.037m-8.77 8.77A6.002 6.002 0 016 14m-3.9 3.9A9.953 9.953 0 011 14c0-5.523 4.477-10 10-10 .57 0 1.13.047 1.677.138" />
        </svg>
      </div>

      {/* Text */}
      <h1 className="text-3xl font-bold text-gray-800">No Internet Connection</h1>
      <p className="mt-2 text-center text-gray-600">
        Please check your network settings. We will automatically reconnect when you are back online.
      </p>

      {/* Button to manually retry (Optional) */}
      <button 
        onClick={() => window.location.reload()} 
        className="mt-8 rounded-lg bg-indigo-600 px-6 py-2 font-semibold text-white transition hover:bg-indigo-700"
      >
        Retry
      </button>
    </div>
  );
};

export default OfflinePage;