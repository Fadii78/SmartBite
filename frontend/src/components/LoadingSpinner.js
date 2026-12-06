import React from 'react';

const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="w-10 h-10 rounded-full border-[3px] border-stone-200 border-t-brand-500 animate-spin" />
      <p className="text-sm font-medium text-stone-500">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
