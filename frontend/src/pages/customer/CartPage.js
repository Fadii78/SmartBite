import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import useCart from '../../hooks/useCart';
import FoodImage from '../../components/FoodImage';
import { formatCurrency, FREE_DELIVERY_THRESHOLD } from '../../utils/formatters';

const CartPage = () => {
  const {
    items,
    subtotal,
    tax,
    deliveryFee,
    totalAmount,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 rounded-3xl bg-brand-50 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10 text-brand-500" />
        </div>
        <h1 className="text-3xl font-extrabold text-charcoal-900">Your Cart is Empty</h1>
        <p className="text-stone-600 max-w-md mx-auto">
          Looks like you have not added any dishes yet. Browse our menu or ask SmartBite AI for tasty suggestions.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/menu"
            className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm"
          >
            Explore Menu
          </Link>
          <Link
            to="/ai-assistant"
            className="px-6 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-charcoal-900 font-bold text-sm"
          >
            Ask SmartBite AI
          </Link>
        </div>
      </div>
    );
  }

  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-charcoal-900">Shopping Cart</h1>
          <p className="text-sm text-stone-500 mt-1">
            Review your items before proceeding to Cash on Delivery checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-sm font-semibold text-rose-600 hover:text-rose-700"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.foodId}
              className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-card"
            >
              <Link
                to={`/menu/${item.foodId}`}
                className="w-full sm:w-28 h-28 rounded-xl overflow-hidden bg-stone-100 shrink-0"
              >
                <FoodImage src={item.image} alt={item.name} />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/menu/${item.foodId}`}
                  className="text-lg font-bold text-charcoal-900 hover:text-brand-600"
                >
                  {item.name}
                </Link>
                {item.categoryName && (
                  <p className="text-xs text-stone-500 mt-0.5">{item.categoryName}</p>
                )}
                <p className="text-sm font-semibold text-brand-600 mt-1">
                  {formatCurrency(item.price)} each
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.foodId, item.quantity - 1)}
                    className="p-2.5 text-charcoal-700 hover:bg-stone-100 rounded-l-xl"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold text-charcoal-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.foodId, item.quantity + 1)}
                    className="p-2.5 text-charcoal-700 hover:bg-stone-100 rounded-r-xl"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right min-w-[85px]">
                  <p className="font-bold text-charcoal-900">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.foodId)}
                  className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700 pt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue browsing menu
          </Link>
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card h-fit space-y-5">
          <h2 className="text-xl font-bold text-charcoal-900">Order Summary</h2>

          {remainingForFreeDelivery > 0 && (
            <div className="p-3 rounded-xl bg-brand-50 border border-brand-100 text-xs text-brand-800">
              Add <span className="font-bold">{formatCurrency(remainingForFreeDelivery)}</span> more to unlock{' '}
              <span className="font-bold">FREE delivery</span>.
            </div>
          )}

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-semibold text-charcoal-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Applicable Tax (8%)</span>
              <span className="font-semibold text-charcoal-900">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Delivery Fee</span>
              <span className="font-semibold text-charcoal-900">
                {deliveryFee === 0 ? (
                  <span className="text-emerald-600 font-bold">FREE</span>
                ) : (
                  formatCurrency(deliveryFee)
                )}
              </span>
            </div>
            <div className="pt-3 border-t border-stone-200 flex justify-between text-lg font-extrabold text-charcoal-900">
              <span>Final Total</span>
              <span className="text-brand-600">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md transition-colors"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
