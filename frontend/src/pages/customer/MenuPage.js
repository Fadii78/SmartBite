import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import FoodCard from '../../components/FoodCard';
import LoadingSpinner from '../../components/LoadingSpinner';

const MenuPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const fetchFoods = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (selectedCategory) params.set('category', selectedCategory);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);

      const { data } = await api.get(`/food?${params.toString()}`);
      setFoods(data.foods || []);
    } catch (err) {
      setError(err.message || 'Failed to load menu items.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, maxPrice, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFoods();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchFoods]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId) next.set('category', catId);
    else next.delete('category');
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setMaxPrice('');
    setSort('popular');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
            Freshly Prepared
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-charcoal-900 mt-1">
            Explore the SmartBite Menu
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Showing available dishes ready for ordering right now.
          </p>
        </div>

        <Link
          to="/ai-assistant"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 text-white text-sm font-semibold self-start transition-colors"
        >
          <Sparkles className="w-4 h-4 text-brand-400" />
          Get SmartBite AI Recommendations
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes, ingredients, or flavors..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Any Price</option>
              <option value="10">Under $10</option>
              <option value="15">Under $15</option>
              <option value="20">Under $20</option>
              <option value="30">Under $30</option>
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <SlidersHorizontal className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="popular">Sort: Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest Dishes</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="button"
              onClick={resetFilters}
              title="Reset filters"
              className="w-full h-full min-h-[42px] inline-flex items-center justify-center rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-600"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleCategoryChange('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              selectedCategory === ''
                ? 'bg-brand-500 text-white shadow-xs'
                : 'bg-stone-100 text-charcoal-800 hover:bg-stone-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => handleCategoryChange(cat._id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedCategory === cat._id
                  ? 'bg-brand-500 text-white shadow-xs'
                  : 'bg-stone-100 text-charcoal-800 hover:bg-stone-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner label="Fetching fresh menu items..." />
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center space-y-3">
          <p className="text-rose-700 font-semibold">{error}</p>
          <button
            type="button"
            onClick={fetchFoods}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold"
          >
            Retry
          </button>
        </div>
      ) : foods.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center space-y-3">
          <h3 className="text-lg font-bold text-charcoal-900">No matching dishes found</h3>
          <p className="text-sm text-stone-500">
            Try adjusting your search keywords, price ceiling, or category filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold"
          >
            Show All Dishes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {foods.map((food) => (
            <FoodCard key={food._id} food={food} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuPage;
