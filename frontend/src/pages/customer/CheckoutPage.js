import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, MapPin, Phone, User, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import useAuth from '../../hooks/useAuth';
import useCart from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatters';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { items, subtotal, tax, deliveryFee, totalAmount, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod] = useState('Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName || '');
      setPhone((prev) => prev || user.phone || '');
      setDeliveryAddress((prev) => prev || user.address || '');
    }
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-charcoal-900">Your cart is empty</h1>
        <p className="text-sm text-stone-600">
          Add dishes from the SmartBite menu before checking out.
        </p>
        <Link
          to="/menu"
          className="inline-block px-6 py-3 rounded-xl bg-brand-500 text-white font-bold text-sm"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !deliveryAddress.trim()) {
      toast.error('Please fill in your name, phone number, and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        phone: phone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        notes: notes.trim(),
        paymentMethod,
        items: items.map((item) => ({
          foodId: item.foodId,
          quantity: item.quantity,
        })),
      };

      const { data } = await api.post('/orders', payload);
      clearCart();
      toast.success(`Order ${data.order.orderNumber} placed successfully!`);
      navigate('/orders');
    } catch (err) {
      toast.error(err.message || 'Could not place order. Please review your cart.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-charcoal-900">Checkout</h1>
        <p className="text-sm text-stone-500 mt-1">
          Final prices and item availability are verified securely against the SmartBite database.
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-5">
            <h2 className="text-lg font-bold text-charcoal-900">Delivery Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Customer Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Phone Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 123-4567"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Delivery Address *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                <textarea
                  required
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Street address, apartment/suite, city"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Order Notes (Optional)
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate code, extra sauces, spice preferences..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-bold text-charcoal-900">Payment Method</h2>
            <div className="p-4 rounded-xl border-2 border-brand-500 bg-brand-50/60 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm text-charcoal-900">Cash on Delivery</p>
                  <p className="text-xs text-stone-600">
                    Pay in cash directly when your order arrives. Online card payments are not enabled yet.
                  </p>
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" />
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card h-fit space-y-5">
          <h2 className="text-lg font-bold text-charcoal-900">Order Summary</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.foodId} className="flex justify-between gap-3 text-sm">
                <span className="text-stone-700">
                  <span className="font-bold text-charcoal-900">{item.quantity}x</span>{' '}
                  {item.name}
                </span>
                <span className="font-semibold text-charcoal-900 shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-stone-200 space-y-2 text-sm">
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
                {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
              </span>
            </div>
            <div className="pt-2 border-t border-stone-200 flex justify-between text-lg font-extrabold text-charcoal-900">
              <span>Total Due</span>
              <span className="text-brand-600">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white font-bold text-sm shadow-md transition-colors"
          >
            {submitting ? 'Placing Order...' : `Confirm Order (${formatCurrency(totalAmount)})`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
