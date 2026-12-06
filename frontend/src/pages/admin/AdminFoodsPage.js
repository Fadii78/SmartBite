import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Sparkles,
  X,
  Upload,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import FoodImage from '../../components/FoodImage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  ingredients: '',
  dietaryTags: '',
  image: '',
  isAvailable: true,
  isFeatured: false,
};

const AdminFoodsPage = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterAvail, setFilterAvail] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  // SmartBite AI Description Generator state
  const [aiDetails, setAiDetails] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiDrafts, setAiDrafts] = useState(null);

  const fetchFoodsAndCategories = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ includeUnavailable: 'true', limit: '100' });
      if (search.trim()) params.set('search', search.trim());
      if (filterCat) params.set('category', filterCat);
      if (filterAvail) params.set('availability', filterAvail);

      const [foodRes, catRes] = await Promise.all([
        api.get(`/food?${params.toString()}`),
        api.get('/categories'),
      ]);
      setFoods(foodRes.data.foods || []);
      setCategories(catRes.data.categories || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load food items.');
    } finally {
      setLoading(false);
    }
  }, [search, filterCat, filterAvail]);

  useEffect(() => {
    const timer = setTimeout(fetchFoodsAndCategories, 200);
    return () => clearTimeout(timer);
  }, [fetchFoodsAndCategories]);

  const openCreateModal = () => {
    setEditingFood(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?._id || '',
    });
    setImageFile(null);
    setAiDetails('');
    setAiDrafts(null);
    setModalOpen(true);
  };

  const openEditModal = (food) => {
    setEditingFood(food);
    setForm({
      name: food.name || '',
      description: food.description || '',
      price: food.price ?? '',
      category: food.category?._id || food.category || '',
      ingredients: Array.isArray(food.ingredients) ? food.ingredients.join(', ') : '',
      dietaryTags: Array.isArray(food.dietaryTags) ? food.dietaryTags.join(', ') : '',
      image: food.image || '',
      isAvailable: Boolean(food.isAvailable),
      isFeatured: Boolean(food.isFeatured),
    });
    setImageFile(null);
    setAiDetails('');
    setAiDrafts(null);
    setModalOpen(true);
  };

  const handleGenerateAIDescription = async () => {
    if (!form.name.trim()) {
      toast.error('Enter the food name first so SmartBite AI knows what dish to describe.');
      return;
    }

    setAiGenerating(true);
    try {
      const selectedCat = categories.find((c) => c._id === form.category);
      const { data } = await api.post('/ai/generate-description', {
        name: form.name.trim(),
        ingredients: form.ingredients
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        category: form.category || undefined,
        categoryName: selectedCat?.name || '',
        additionalDetails: aiDetails.trim(),
      });
      setAiDrafts(data);
      toast.success('SmartBite AI generated descriptions for your review!');
    } catch (err) {
      toast.error(err.message || 'Failed to generate AI description.');
    } finally {
      setAiGenerating(false);
    }
  };

  const applyDraftDescription = (text) => {
    setForm((prev) => ({ ...prev, description: text }));
    toast.success('Approved description applied to form. Review and save when ready.');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('description', form.description.trim());
      formData.append('price', form.price);
      formData.append('category', form.category);
      formData.append('ingredients', form.ingredients);
      formData.append('dietaryTags', form.dietaryTags);
      formData.append('isAvailable', String(form.isAvailable));
      formData.append('isFeatured', String(form.isFeatured));
      if (imageFile) {
        formData.append('imageFile', imageFile);
      } else {
        formData.append('image', form.image.trim());
      }

      if (editingFood) {
        await api.put(`/food/${editingFood._id}`, formData);
        toast.success('Food product updated!');
      } else {
        await api.post('/food', formData);
        toast.success('Food product created!');
      }

      setModalOpen(false);
      fetchFoodsAndCategories();
    } catch (err) {
      toast.error(err.message || 'Could not save food product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (food) => {
    if (!window.confirm(`Delete "${food.name}" permanently?`)) return;
    try {
      await api.delete(`/food/${food._id}`);
      toast.success('Food product deleted.');
      fetchFoodsAndCategories();
    } catch (err) {
      toast.error(err.message || 'Failed to delete food product.');
    }
  };

  const handleToggleAvailability = async (food) => {
    try {
      await api.put(`/food/${food._id}`, { isAvailable: !food.isAvailable });
      toast.success(
        `"${food.name}" marked as ${!food.isAvailable ? 'Available' : 'Unavailable'}.`
      );
      fetchFoodsAndCategories();
    } catch (err) {
      toast.error(err.message || 'Failed to update availability.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-charcoal-900">Food Management</h2>
          <p className="text-sm text-stone-500">
            Manage dishes, prices, availability, images, and SmartBite AI menu descriptions.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Food Item
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-card grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={filterAvail}
          onChange={(e) => setFilterAvail(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Availability</option>
          <option value="available">Available Only</option>
          <option value="unavailable">Unavailable Only</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner label="Loading menu products..." />
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3.5">Dish</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Availability</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {foods.map((food) => (
                  <tr key={food._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                          <FoodImage src={food.image} alt={food.name} />
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <p className="font-bold text-charcoal-900 truncate">{food.name}</p>
                          <p className="text-xs text-stone-500 truncate">{food.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-stone-700 font-medium">
                      {food.category?.name || '—'}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-charcoal-900">
                      {formatCurrency(food.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(food)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                          food.isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        }`}
                      >
                        {food.isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(food)}
                          className="p-2 rounded-lg border border-stone-200 text-charcoal-700 hover:bg-stone-100"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(food)}
                          className="p-2 rounded-lg border border-stone-200 text-rose-600 hover:bg-rose-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {foods.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-stone-400">
                      No food items match your current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal with SmartBite AI Description Generator */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-charcoal-900">
                {editingFood ? 'Edit Food Product' : 'Add New Food Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-charcoal-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                    Food Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Truffle Mushroom Burger"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                    Price (USD) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="12.99"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                    Dietary / Highlight Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.dietaryTags}
                    onChange={(e) => setForm({ ...form, dietaryTags: e.target.value })}
                    placeholder="Popular, Spicy, Vegetarian"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                  Ingredients (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.ingredients}
                  onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                  placeholder="Beef patty, aged cheddar, brioche bun, chipotle aioli"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* SmartBite AI Menu Description Generator */}
              <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-600" />
                    <span className="text-sm font-bold text-charcoal-900">
                      SmartBite AI Description Generator
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={aiGenerating}
                    onClick={handleGenerateAIDescription}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 disabled:bg-stone-400 text-white text-xs font-bold"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                    {aiGenerating ? 'Generating...' : 'Generate with SmartBite AI'}
                  </button>
                </div>

                <input
                  type="text"
                  value={aiDetails}
                  onChange={(e) => setAiDetails(e.target.value)}
                  placeholder="Additional details for AI (e.g. wood-fired, smoky flavor, crispy texture)..."
                  className="w-full px-3 py-2 rounded-xl border border-brand-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />

                {aiDrafts && (
                  <div className="space-y-2.5 pt-2">
                    <p className="text-[11px] font-bold uppercase text-brand-800">
                      Review &amp; Approve a Draft Before Saving:
                    </p>
                    {[
                      { label: 'Professional Description', text: aiDrafts.professionalDescription },
                      { label: 'Menu Card Description', text: aiDrafts.menuDescription },
                      { label: 'Short Tagline', text: aiDrafts.shortDescription },
                    ].map((draft) => (
                      <div
                        key={draft.label}
                        className="p-3 rounded-xl bg-white border border-brand-200 flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className="text-[11px] font-bold text-stone-500 uppercase">
                            {draft.label}
                          </p>
                          <p className="text-xs text-charcoal-800 mt-0.5">{draft.text}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => applyDraftDescription(draft.text)}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold"
                        >
                          <Check className="w-3 h-3" />
                          Approve
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Write or approve an AI-generated dish description..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                    Or Upload Image File
                  </label>
                  <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-stone-300 hover:border-brand-400 cursor-pointer text-xs font-medium text-stone-600">
                    <Upload className="w-4 h-4 text-brand-500" />
                    <span className="truncate">
                      {imageFile ? imageFile.name : 'Choose JPG/PNG/WebP (max 5MB)'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    className="w-4 h-4 accent-brand-500"
                  />
                  Available for Ordering
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="w-4 h-4 accent-brand-500"
                  />
                  Featured on Home Page
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white text-sm font-bold"
                >
                  {saving ? 'Saving...' : editingFood ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFoodsPage;
