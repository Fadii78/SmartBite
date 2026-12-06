import React from 'react';

const Logo = ({ dark = false, admin = false, size = 'md' }) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSizes[size]} rounded-xl bg-charcoal-900 flex items-center justify-center shadow-sm ring-1 ring-white/10 relative overflow-hidden`}
      >
        <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="15" fill="#F97316" />
          <path
            d="M14.5 12.5v7.2c0 2 1.4 3.4 3 3.7v4.8h2v-4.8c1.6-.3 3-1.7 3-3.7v-7.2h-1.6v5.5h-1.2v-5.5h-1.4v5.5h-1.2v-5.5h-1.6z"
            fill="#FFFFFF"
          />
          <path
            d="M24.8 12.5c-1.4 0-2.2 1.3-2.2 3.3v6h2.2v6.4h1.9V12.5h-1.9z"
            fill="#FFFFFF"
          />
        </svg>
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-brand-400 ring-2 ring-charcoal-900" />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSizes[size]} font-bold tracking-tight ${
            dark ? 'text-white' : 'text-charcoal-900'
          }`}
        >
          Smart<span className="text-brand-500">Bite</span>
        </span>
        {admin && (
          <span className="text-[10px] font-semibold uppercase tracking-widest text-brand-400 mt-0.5">
            Admin Suite
          </span>
        )}
      </div>
    </div>
  );
};

export default Logo;
