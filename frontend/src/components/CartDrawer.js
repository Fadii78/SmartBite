import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import useCart from '../hooks/useCart';
import FoodImage from './FoodImage';
import { formatCurrency, FREE_DELIVERY_THRESHOLD } from '../utils/formatters';

const CartDrawer = () => {
  const {
    items,
    subtotal,
    tax,
    deliveryFee,
    totalAmount,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeItem,
  } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-charcoal-950/60 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-fade-in">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-charcoal-900 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brand-400" />
            <h2 className="text-lg font-bold">Your SmartBite Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length > 0 && remainingForFreeDelivery > 0 && (
          <div className="px-6 py-2.5 bg-brand-50 border-b border-brand-100 text-xs font-medium text-brand-800">
            Add <span className="font-bold">{formatCurrency(remainingForFreeDelivery)}</span> more for{' '}
            <span className="font-bold">FREE delivery</span>!
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-brand-50 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-brand-500" />
              </div>
              <h3 className="text-lg font-bold text-charcoal-900 mb-1">Your cart is empty</h3>
              <p className="text-sm text-stone-500 max-w-xs mb-6">
                Explore our chef-crafted menu or ask SmartBite AI for personalized dish ideas.
              </p>
              <Link
                to="/menu"
                onClick={() => setIsCartOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold transition-colors"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.foodId}
                className="flex gap-3.5 p-3 rounded-xl border border-stone-200 bg-stone-50/50"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-stone-100">
                  <FoodImage src={item.image} alt={item.name} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-charcoal-900 text-sm truncate">
                      {item.name}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeItem(item.foodId)}
                      className="text-stone-400 hover:text-rose-600 transition-colors"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {formatCurrency(item.price)} each
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.foodId, item.quantity - 1)}
                        className="p-1.5 text-stone-600 hover:text-charcoal-900"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-charcoal-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.foodId, item.quantity + 1)}
                        className="p-1.5 text-stone-600 hover:text-charcoal-900"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-charcoal-900">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-stone-200 bg-stone-50 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-medium text-charcoal-900">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Tax (8%)</span>
                <span className="font-medium text-charcoal-900">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery Fee</span>
                <span className="font-medium text-charcoal-900">
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-semibold">FREE</span>
                  ) : (
                    formatCurrency(deliveryFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-charcoal-900 pt-2 border-t border-stone-200">
                <span>Total</span>
                <span className="text-brand-600">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center justify-center px-4 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-sm font-semibold text-charcoal-900 transition-colors"
              >
                View Cart
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold transition-colors shadow-sm"
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
