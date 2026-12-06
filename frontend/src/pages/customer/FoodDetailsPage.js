import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, ShoppingBag, Star, CheckCircle2, XCircle } from 'lucide-react';
import api from '../../services/api';
import useCart from '../../hooks/useCart';
import FoodImage from '../../components/FoodImage';
import FoodCard from '../../components/FoodCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency } from '../../utils/formatters';

const FoodDetailsPage = () => {
  const { id } = useParams();
  const { addItem } = useCart();

  const [food, setFood] = useState(null);
  const [relatedFoods, setRelatedFoods] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFood = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/food/${id}`);
        setFood(data.food);
        setRelatedFoods(data.relatedFoods || []);
        setQuantity(1);
      } catch (err) {
        setError(err.message || 'Unable to load dish details.');
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Loading dish details..." />;
  }

  if (error || !food) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-charcoal-900">Dish Not Found</h2>
        <p className="text-stone-600">{error || 'This dish could not be located.'}</p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 text-white font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <div>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-brand-600 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Menu
        </Link>

        <div className="bg-white rounded-3xl border border-stone-200 shadow-card overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <div className="h-80 sm:h-[440px] lg:h-full bg-stone-100">
            <FoodImage src={food.image} alt={food.name} />
          </div>

          <div className="p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                {food.category?.name && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200">
                    {food.category.name}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-charcoal-800">
                  <Star className="w-3.5 h-3.5 fill-brand-500 text-brand-500" />
                  {Number(food.rating || 4.8).toFixed(1)}
                </span>
                {food.isAvailable ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Available Now
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                    <XCircle className="w-3.5 h-3.5" />
                    Currently Unavailable
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-charcoal-900">
                  {food.name}
                </h1>
                <span className="text-3xl font-extrabold text-brand-600">
                  {formatCurrency(food.price)}
                </span>
              </div>

              <p className="text-base text-stone-600 leading-relaxed">
                {food.description}
              </p>

              {Array.isArray(food.ingredients) && food.ingredients.length > 0 && (
                <div className="pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2.5">
                    Key Ingredients
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {food.ingredients.map((ing) => (
                      <span
                        key={ing}
                        className="px-3 py-1 rounded-lg bg-stone-100 text-charcoal-800 text-xs font-medium"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(food.dietaryTags) && food.dietaryTags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {food.dietaryTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-stone-200 flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-xl border border-stone-300 bg-stone-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-charcoal-800 hover:bg-stone-100 rounded-l-xl"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 text-base font-bold text-charcoal-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="p-3 text-charcoal-800 hover:bg-stone-100 rounded-r-xl"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!food.isAvailable}
                onClick={() => addItem(food, quantity)}
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white font-bold text-sm shadow-md transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {food.isAvailable
                  ? `Add to Cart — ${formatCurrency(food.price * quantity)}`
                  : 'Currently Unavailable'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Food Items */}
      {relatedFoods.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-charcoal-900">
            More in {food.category?.name || 'This Category'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedFoods.map((item) => (
              <FoodCard key={item._id} food={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default FoodDetailsPage;
