import React, { useCallback, useEffect, useState } from 'react';
import { Search, Eye, X, MapPin, Phone, Check, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatters';

const STATUS_OPTIONS = ['', 'Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];

const FALLBACK_TRANSITIONS = {
  Pending: ['Preparing', 'Ready', 'Delivered', 'Confirmed', 'Cancelled'],
  Confirmed: ['Preparing', 'Ready', 'Delivered', 'Cancelled'],
  Preparing: ['Ready', 'Delivered', 'Cancelled'],
  Ready: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [allowedTransitions, setAllowedTransitions] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);

      const { data } = await api.get(`/orders?${params.toString()}`);
      setOrders(data.orders || []);
      setAllowedTransitions(data.allowedTransitions || {});
    } catch (err) {
      toast.error(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchOrders, 200);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status: nextStatus });
      toast.success(`Order updated to ${nextStatus}`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data.order);
      }
    } catch (err) {
      toast.error(err.message || 'Could not update order status.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-charcoal-900">Order Management</h2>
        <p className="text-sm text-stone-500">
          Review incoming orders, accept or cancel requests, and progress kitchen fulfillment stages.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-card grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, customer name, phone, or address..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          {STATUS_OPTIONS.map((st) => (
            <option key={st || 'all'} value={st}>
              {st ? `Status: ${st}` : 'All Order Statuses'}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3.5">Order #</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Items</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Update Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((order) => {
                  const nextOptions =
                    allowedTransitions[order.orderStatus] ??
                    FALLBACK_TRANSITIONS[order.orderStatus] ??
                    [];
                  return (
                    <tr key={order._id} className="hover:bg-stone-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-charcoal-900">{order.orderNumber}</p>
                        <p className="text-[11px] text-stone-400">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-charcoal-900">{order.customerName}</p>
                        <p className="text-xs text-stone-500">{order.phone}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-stone-600 max-w-xs truncate">
                        {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-charcoal-900">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={order.orderStatus} />
                      </td>
                      <td className="px-5 py-3.5">
                        {nextOptions.length === 0 ? (
                          <span className="text-xs text-stone-400 italic">Finalized</span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {order.orderStatus === 'Pending' && (
                              <button
                                type="button"
                                disabled={updatingId === order._id}
                                onClick={() => handleStatusUpdate(order._id, 'Confirmed')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                              >
                                <Check className="w-3 h-3" />
                                Accept
                              </button>
                            )}
                            <select
                              disabled={updatingId === order._id}
                              value={order.orderStatus}
                              onChange={(e) => {
                                const next = e.target.value;
                                if (next && next !== order.orderStatus) {
                                  handleStatusUpdate(order._id, next);
                                }
                              }}
                              aria-label={`Update status for ${order.orderNumber}`}
                              className="px-2.5 py-1 rounded-lg border border-stone-200 text-xs bg-white font-semibold text-charcoal-800"
                            >
                              <option value={order.orderStatus}>{order.orderStatus}</option>
                              {nextOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-charcoal-700"
                          title="View order details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-stone-400">
                      No orders match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/60">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-charcoal-900">
                  Order {selectedOrder.orderNumber}
                </h3>
                <p className="text-xs text-stone-500">{formatDate(selectedOrder.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-charcoal-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusBadge status={selectedOrder.orderStatus} />
                <div className="flex flex-wrap gap-2">
                  {(
                    allowedTransitions[selectedOrder.orderStatus] ??
                    FALLBACK_TRANSITIONS[selectedOrder.orderStatus] ??
                    []
                  ).map((nextStatus) => (
                    <button
                      key={nextStatus}
                      type="button"
                      disabled={updatingId === selectedOrder._id}
                      onClick={() => handleStatusUpdate(selectedOrder._id, nextStatus)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${
                        nextStatus === 'Cancelled'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                          : 'bg-brand-500 text-white hover:bg-brand-600'
                      }`}
                    >
                      {nextStatus === 'Cancelled' && <XCircle className="w-3.5 h-3.5" />}
                      Mark {nextStatus}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5 text-sm">
                <p className="font-bold text-charcoal-900">{selectedOrder.customerName}</p>
                <p className="text-xs text-stone-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand-500" />
                  {selectedOrder.phone}
                </p>
                <p className="text-xs text-stone-600 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                  {selectedOrder.deliveryAddress}
                </p>
                {selectedOrder.notes && (
                  <p className="text-xs text-stone-500 italic pt-1">
                    Notes: {selectedOrder.notes}
                  </p>
                )}
              </div>

              <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="px-4 py-3 flex justify-between text-sm">
                    <span>
                      <strong className="text-charcoal-900">{item.quantity}x</strong> {item.name}
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 text-sm pt-2 border-t border-stone-200">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax</span>
                  <span>{formatCurrency(selectedOrder.tax)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Delivery Fee</span>
                  <span>
                    {selectedOrder.deliveryFee === 0
                      ? 'FREE'
                      : formatCurrency(selectedOrder.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between font-extrabold text-base text-charcoal-900 pt-2 border-t border-stone-200">
                  <span>Total ({selectedOrder.paymentMethod})</span>
                  <span className="text-brand-600">
                    {formatCurrency(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
