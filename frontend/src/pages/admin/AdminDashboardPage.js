import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Users,
  UtensilsCrossed,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import FoodImage from '../../components/FoodImage';
import { formatCurrency, formatDate } from '../../utils/formatters';

const AdminDashboardPage = () => {
  const [overview, setOverview] = useState(null);
  const [revenueData, setRevenueData] = useState({ daily: [], weekly: [], monthly: [] });
  const [popularProducts, setPopularProducts] = useState([]);
  const [statusDist, setStatusDist] = useState([]);
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [ovRes, revRes, popRes, statRes] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/revenue'),
          api.get('/analytics/popular-products?limit=5'),
          api.get('/analytics/order-status'),
        ]);
        setOverview(ovRes.data.overview);
        setRevenueData({
          daily: revRes.data.daily || [],
          weekly: revRes.data.weekly || [],
          monthly: revRes.data.monthly || [],
        });
        setPopularProducts(popRes.data.popularProducts || []);
        setStatusDist(statRes.data.distribution || []);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading SmartBite Admin metrics..." />;

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-medium">
        {error}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(overview?.totalRevenue || 0),
      icon: DollarSign,
      accent: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Total Orders',
      value: overview?.totalOrders ?? 0,
      icon: ShoppingBag,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Total Customers',
      value: overview?.totalCustomers ?? 0,
      icon: Users,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Food Products',
      value: overview?.totalFoodProducts ?? 0,
      icon: UtensilsCrossed,
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Pending Orders',
      value: overview?.pendingOrders ?? 0,
      icon: Clock,
      accent: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Completed Orders',
      value: overview?.completedOrders ?? 0,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600',
    },
  ];

  const activeChartSeries = revenueData[period] || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-charcoal-900">Dashboard Overview</h2>
          <p className="text-sm text-stone-500">
            Live restaurant performance metrics queried directly from MongoDB.
          </p>
        </div>
        <Link
          to="/admin/analytics"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 text-white text-xs font-bold transition-colors"
        >
          Open SmartBite AI Sales Insights
          <ArrowRight className="w-4 h-4 text-brand-400" />
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="bg-white rounded-2xl border border-stone-200 p-5 shadow-card flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-stone-500">{label}</span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-charcoal-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Revenue Chart + Order Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 min-w-0 bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-charcoal-900">Revenue Performance</h3>
              <p className="text-xs text-stone-500">Excludes cancelled orders</p>
            </div>
            <div className="inline-flex rounded-xl bg-stone-100 p-1">
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    period === p
                      ? 'bg-white text-charcoal-900 shadow-xs'
                      : 'text-stone-600 hover:text-charcoal-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72">
            {activeChartSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-stone-400">
                No revenue records available for this period yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activeChartSeries}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#78716C' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#78716C' }} />
                  <Tooltip
                    formatter={(value) => [formatCurrency(value), 'Revenue']}
                    contentStyle={{ borderRadius: '12px', borderColor: '#E7E5E4' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#F97316"
                    strokeWidth={2.5}
                    fill="url(#revGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Order Status Overview */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-charcoal-900">Order Status Overview</h3>
            <Link to="/admin/orders" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Manage
            </Link>
          </div>
          <div className="space-y-3">
            {statusDist.map((row) => (
              <div
                key={row.status}
                className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200/70"
              >
                <StatusBadge status={row.status} />
                <div className="text-right">
                  <p className="text-sm font-bold text-charcoal-900">{row.count} orders</p>
                  <p className="text-[11px] text-stone-500">{formatCurrency(row.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders & Popular Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-charcoal-900">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View All Orders →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <th className="py-2.5 pr-4">Order</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {(overview?.recentOrders || []).map((order) => (
                  <tr key={order._id} className="hover:bg-stone-50/70">
                    <td className="py-3 pr-4 font-bold text-charcoal-900">{order.orderNumber}</td>
                    <td className="py-3 pr-4 text-stone-700">{order.customerName}</td>
                    <td className="py-3 pr-4 text-xs text-stone-500">
                      {formatDate(order.createdAt, false)}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-charcoal-900">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                  </tr>
                ))}
                {(!overview?.recentOrders || overview.recentOrders.length === 0) && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-stone-400 text-sm">
                      No orders placed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-charcoal-900">Popular Food Products</h3>
            <Link to="/admin/foods" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Manage Menu →
            </Link>
          </div>

          <div className="space-y-3">
            {popularProducts.map((item) => (
              <div
                key={item._id || item.name}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-stone-100 bg-stone-50/50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                    <FoodImage src={item.image} alt={item.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-charcoal-900 truncate">{item.name}</p>
                    <p className="text-xs text-stone-500">{item.totalQuantity} units sold</p>
                  </div>
                </div>
                <span className="font-bold text-sm text-brand-600 shrink-0">
                  {formatCurrency(item.totalRevenue)}
                </span>
              </div>
            ))}
            {popularProducts.length === 0 && (
              <p className="text-sm text-stone-400 text-center py-6">
                Popular product rankings will appear as orders arrive.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
