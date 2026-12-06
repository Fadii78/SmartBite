import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Eye } from 'lucide-react';
import FoodImage from './FoodImage';
import useCart from '../hooks/useCart';
import { formatCurrency } from '../utils/formatters';

const FoodCard = ({ food }) => {
  const { addItem } = useCart();

  return (
    <div className="group bg-white rounded-2xl border border-stone-200/80 shadow-card hover:shadow-soft transition-all duration-300 overflow-hidden flex flex-col">
      <Link to={`/menu/${food._id}`} className="relative h-52 overflow-hidden bg-stone-100 block">
        <FoodImage
          src={food.image}
          alt={food.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {food.category?.name && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-charcoal-900/85 text-white backdrop-blur-sm">
              {food.category.name}
            </span>
          )}
          {food.isFeatured && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-500 text-white">
              Featured
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-white/95 text-charcoal-900 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-brand-500 text-brand-500" />
            {Number(food.rating || 4.8).toFixed(1)}
          </span>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-2">
          <Link
            to={`/menu/${food._id}`}
            className="text-lg font-bold text-charcoal-900 group-hover:text-brand-600 transition-colors line-clamp-1"
          >
            {food.name}
          </Link>
          <span className="text-lg font-extrabold text-brand-600 shrink-0">
            {formatCurrency(food.price)}
          </span>
        </div>

        <p className="text-sm text-stone-600 line-clamp-2 mb-3 flex-1">
          {food.description}
        </p>

        <div className="flex items-center justify-between gap-2 mb-4">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              food.isAvailable ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                food.isAvailable ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {food.isAvailable ? 'Available' : 'Unavailable'}
          </span>

          {Array.isArray(food.dietaryTags) && food.dietaryTags.length > 0 && (
            <span className="text-xs font-medium text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md truncate max-w-[140px]">
              {food.dietaryTags[0]}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-100">
          <Link
            to={`/menu/${food._id}`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-stone-200 text-charcoal-800 hover:bg-stone-50 text-sm font-semibold transition-colors"
          >
            <Eye className="w-4 h-4" />
            Details
          </Link>
          <button
            type="button"
            disabled={!food.isAvailable}
            onClick={() => addItem(food, 1)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
