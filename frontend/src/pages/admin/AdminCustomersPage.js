import React, { useCallback, useEffect, useState } from 'react';
import { Search, Eye, X, Mail, Phone, MapPin, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [detailModal, setDetailModal] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/users?${params.toString()}`);
      setCustomers(data.customers || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchCustomers, 200);
    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  const openCustomerDetails = async (customerId) => {
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/users/${customerId}`);
      setDetailModal({ user: data.user, orders: data.orders || [] });
    } catch (err) {
      toast.error(err.message || 'Could not load customer details.');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-charcoal-900">Customer Management</h2>
        <p className="text-sm text-stone-500">
          View registered SmartBite customers, order frequency, and order history.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-card">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, or phone..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading customer directory..." />
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5">Orders</th>
                  <th className="px-5 py-3.5">Total Spent</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3.5 font-bold text-charcoal-900">{c.fullName}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-charcoal-800">{c.email}</p>
                      <p className="text-xs text-stone-500">{c.phone || 'No phone saved'}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-500">
                      {formatDate(c.createdAt, false)}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-charcoal-900">
                      {c.orderCount ?? 0}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-brand-600">
                      {formatCurrency(c.totalSpent || 0)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={detailLoading}
                        onClick={() => openCustomerDetails(c._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-semibold text-charcoal-800"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-stone-400">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {detailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/60">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-charcoal-900">
                {detailModal.user.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="p-1.5 text-stone-400 hover:text-charcoal-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200 text-xs space-y-1">
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-charcoal-800">
                    <Mail className="w-3.5 h-3.5 text-brand-500" />
                    {detailModal.user.email}
                  </p>
                  <p className="flex items-center gap-2 text-charcoal-800">
                    <Phone className="w-3.5 h-3.5 text-brand-500" />
                    {detailModal.user.phone || 'Not provided'}
                  </p>
                  <p className="flex items-start gap-2 text-charcoal-800">
                    <MapPin className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                    {detailModal.user.address || 'Not provided'}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-charcoal-800">
                    <Calendar className="w-3.5 h-3.5 text-brand-500" />
                    Registered: {formatDate(detailModal.user.createdAt, false)}
                  </p>
                  <p className="font-bold text-sm text-charcoal-900">
                    Total Orders: {detailModal.user.orderCount}
                  </p>
                  <p className="font-bold text-sm text-brand-600">
                    Lifetime Spend: {formatCurrency(detailModal.user.totalSpent)}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Customer Order History
                </h4>
                {detailModal.orders.length === 0 ? (
                  <p className="text-sm text-stone-400">No orders placed by this customer yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {detailModal.orders.map((order) => (
                      <div
                        key={order._id}
                        className="p-3.5 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <div>
                          <p className="font-bold text-charcoal-900">{order.orderNumber}</p>
                          <p className="text-xs text-stone-500">{formatDate(order.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge status={order.orderStatus} />
                          <span className="font-bold text-charcoal-900">
                            {formatCurrency(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomersPage;
