import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, RefreshCw, MapPin, Phone, Clock, CheckCircle2, XCircle } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import FoodImage from '../../components/FoodImage';
import { formatCurrency, formatDate, ORDER_STATUS_FLOW } from '../../utils/formatters';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/my-orders');
      const list = data.orders || [];
      setOrders(list);
      setSelectedOrder((prev) => {
        if (!prev && list.length > 0) return list[0];
        if (prev) {
          return list.find((o) => o._id === prev._id) || list[0] || null;
        }
        return null;
      });
    } catch (err) {
      setError(err.message || 'Unable to load your orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (loading) {
    return <LoadingSpinner label="Loading your order history..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-charcoal-900">My Orders &amp; Tracking</h1>
          <p className="text-sm text-stone-500 mt-1">
            Track live preparation progress and view past receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-sm font-semibold text-charcoal-800"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Status
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-500 flex items-center justify-center mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-charcoal-900">No Orders Yet</h2>
          <p className="text-sm text-stone-500 max-w-md mx-auto">
            You have not placed any orders yet. Explore our freshly prepared dishes to get started!
          </p>
          <Link
            to="/menu"
            className="inline-block px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Orders List */}
          <div className="lg:col-span-5 space-y-3">
            {orders.map((order) => {
              const isSelected = selectedOrder?._id === order._id;
              return (
                <button
                  key={order._id}
                  type="button"
                  onClick={() => setSelectedOrder(order)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-white border-brand-500 ring-2 ring-brand-500/20 shadow-soft'
                      : 'bg-white border-stone-200 hover:border-stone-300 shadow-card'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-bold text-sm text-charcoal-900">
                      {order.orderNumber}
                    </span>
                    <StatusBadge status={order.orderStatus} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDate(order.createdAt)}
                    </span>
                    <span className="font-bold text-sm text-brand-600">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 mt-2 truncate">
                    {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Order Detail & Live Stepper */}
          {selectedOrder && (
            <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-card space-y-6 h-fit">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-200">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Order Details
                  </span>
                  <h2 className="text-2xl font-extrabold text-charcoal-900">
                    {selectedOrder.orderNumber}
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Placed on {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>
                <StatusBadge status={selectedOrder.orderStatus} />
              </div>

              {/* Order Progress Stepper */}
              {selectedOrder.orderStatus === 'Cancelled' ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-800 text-sm font-medium">
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  This order has been cancelled.
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Live Order Tracking
                  </h3>
                  <div className="grid grid-cols-5 gap-2">
                    {ORDER_STATUS_FLOW.map((step, idx) => {
                      const currentIdx = ORDER_STATUS_FLOW.indexOf(selectedOrder.orderStatus);
                      const completed = idx <= currentIdx;
                      return (
                        <div key={step} className="text-center space-y-1.5">
                          <div
                            className={`h-2 rounded-full transition-colors ${
                              completed ? 'bg-brand-500' : 'bg-stone-200'
                            }`}
                          />
                          <div className="flex items-center justify-center gap-1">
                            {completed && (
                              <CheckCircle2 className="w-3 h-3 text-brand-600 shrink-0 hidden sm:inline" />
                            )}
                            <span
                              className={`text-[11px] font-semibold ${
                                completed ? 'text-charcoal-900' : 'text-stone-400'
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Items */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Ordered Dishes
                </h3>
                <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="p-3.5 flex items-center justify-between gap-3 bg-stone-50/40">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                          <FoodImage src={item.image} alt={item.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-charcoal-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-stone-500">
                            {item.quantity} × {formatCurrency(item.price)}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-sm text-charcoal-900 shrink-0">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery & Payment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-stone-50 p-4 rounded-xl border border-stone-200">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase text-stone-500">Delivery Info</p>
                  <p className="font-semibold text-charcoal-900">{selectedOrder.customerName}</p>
                  <p className="text-xs text-stone-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                    {selectedOrder.deliveryAddress}
                  </p>
                  <p className="text-xs text-stone-600 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                    {selectedOrder.phone}
                  </p>
                  {selectedOrder.notes && (
                    <p className="text-xs text-stone-500 italic pt-1">
                      Note: “{selectedOrder.notes}”
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase text-stone-500">Receipt Summary</p>
                  <div className="flex justify-between text-xs text-stone-600">
                    <span>Subtotal</span>
                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-stone-600">
                    <span>Tax</span>
                    <span>{formatCurrency(selectedOrder.tax)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-stone-600">
                    <span>Delivery Fee</span>
                    <span>
                      {selectedOrder.deliveryFee === 0
                        ? 'FREE'
                        : formatCurrency(selectedOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-charcoal-900 pt-1.5 border-t border-stone-200">
                    <span>Total ({selectedOrder.paymentMethod})</span>
                    <span className="text-brand-600">
                      {formatCurrency(selectedOrder.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
