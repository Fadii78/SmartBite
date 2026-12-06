import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { resolveImageUrl } from '../utils/formatters';

const FoodImage = ({ src, alt, className = 'w-full h-full object-cover' }) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src);

  if (!resolved || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-brand-50 text-stone-400 ${className}`}
      >
        <UtensilsCrossed className="w-8 h-8 text-brand-400 mb-1" />
        <span className="text-xs font-medium text-stone-500 px-2 text-center line-clamp-1">
          {alt || 'SmartBite Dish'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || 'SmartBite Dish'}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

export default FoodImage;
