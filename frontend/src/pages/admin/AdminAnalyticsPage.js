import React, { useEffect, useState } from 'react';
import { Sparkles, Database, TrendingUp, AlertTriangle, RefreshCw } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency } from '../../utils/formatters';

const PIE_COLORS = ['#F59E0B', '#0EA5E9', '#F97316', '#6366F1', '#10B981', '#F43F5E'];

const AdminAnalyticsPage = () => {
  const [revenue, setRevenue] = useState({ daily: [], weekly: [], monthly: [] });
  const [popularProducts, setPopularProducts] = useState([]);
  const [categoryPerf, setCategoryPerf] = useState([]);
  const [statusDist, setStatusDist] = useState([]);
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const [revRes, popRes, statRes] = await Promise.all([
          api.get('/analytics/revenue'),
          api.get('/analytics/popular-products?limit=8'),
          api.get('/analytics/order-status'),
        ]);
        setRevenue({
          daily: revRes.data.daily || [],
          weekly: revRes.data.weekly || [],
          monthly: revRes.data.monthly || [],
        });
        setPopularProducts(popRes.data.popularProducts || []);
        setCategoryPerf(popRes.data.categoryPerformance || []);
        setStatusDist(statRes.data.distribution || []);
      } catch (err) {
        toast.error(err.message || 'Failed to load sales analytics.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const handleGenerateInsights = async () => {
    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/sales-insights');
      setAiInsights(data);
      toast.success('SmartBite AI sales insights generated!');
    } catch (err) {
      toast.error(err.message || 'Could not generate AI sales insights.');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Running MongoDB analytics aggregations..." />;

  const activeSeries = revenue[period] || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-charcoal-900">
            Sales Analytics &amp; SmartBite AI Insights
          </h2>
          <p className="text-sm text-stone-500">
            Real-time MongoDB aggregation charts paired with SmartBite AI executive commentary.
          </p>
        </div>

        <button
          type="button"
          disabled={aiLoading}
          onClick={handleGenerateInsights}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white text-sm font-bold shadow-sm transition-colors"
        >
          {aiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {aiLoading ? 'Analyzing Sales Data...' : 'Generate SmartBite AI Insights'}
        </button>
      </div>

      {/* SmartBite AI Sales Insights Panel */}
      {aiInsights && (
        <div className="bg-charcoal-900 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold">SmartBite AI Sales Analysis</h3>
                <p className="text-xs text-stone-400">
                  Powered by Groq API • Strictly grounded in live MongoDB aggregates
                </p>
              </div>
            </div>
            {aiInsights.insufficientData && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                Limited Sample Size
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Observed MongoDB Facts */}
            <div className="lg:col-span-5 bg-charcoal-800/80 rounded-2xl p-5 border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Database className="w-4 h-4" />
                Verified Database Facts (MongoDB)
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm pt-1">
                <div className="p-3 rounded-xl bg-charcoal-900">
                  <p className="text-[11px] text-stone-400">Total Revenue</p>
                  <p className="text-lg font-extrabold text-white">
                    {formatCurrency(aiInsights.facts?.totalRevenue || 0)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-charcoal-900">
                  <p className="text-[11px] text-stone-400">Total Orders</p>
                  <p className="text-lg font-extrabold text-white">
                    {aiInsights.facts?.totalOrders ?? 0}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-charcoal-900">
                  <p className="text-[11px] text-stone-400">Avg. Order Value</p>
                  <p className="text-lg font-extrabold text-brand-400">
                    {formatCurrency(aiInsights.facts?.averageOrderValue || 0)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-charcoal-900">
                  <p className="text-[11px] text-stone-400">Completed / Pending</p>
                  <p className="text-lg font-extrabold text-white">
                    {aiInsights.facts?.completedOrders ?? 0} / {aiInsights.facts?.pendingOrders ?? 0}
                  </p>
                </div>
              </div>
            </div>

            {/* AI Interpretation & Recommendations */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-4 rounded-2xl bg-charcoal-800/70 border border-white/10">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-400 mb-1">
                  Executive Summary
                </p>
                <p className="text-sm text-stone-200 leading-relaxed">
                  {aiInsights.insights?.executiveSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-charcoal-800/70 border border-white/10 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Top Performers
                  </p>
                  <ul className="text-xs text-stone-300 space-y-1.5 list-disc pl-4">
                    {(aiInsights.insights?.popularHighlights || []).map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-charcoal-800/70 border border-white/10 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Low-Volume Dishes
                  </p>
                  <ul className="text-xs text-stone-300 space-y-1.5 list-disc pl-4">
                    {(aiInsights.insights?.weakProductObservations || []).map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-brand-500/15 border border-brand-400/30 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-300 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  SmartBite AI Business Recommendations (Advisory)
                </p>
                <ul className="text-xs sm:text-sm text-stone-200 space-y-1.5 list-disc pl-5">
                  {(aiInsights.insights?.recommendations || []).map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revenue Charts */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-charcoal-900">
              {period === 'daily' ? 'Daily' : period === 'weekly' ? 'Weekly' : 'Monthly'} Revenue &amp; Orders
            </h3>
            <p className="text-xs text-stone-500">Aggregated from non-cancelled MongoDB orders</p>
          </div>
          <div className="inline-flex rounded-xl bg-stone-100 p-1">
            {['daily', 'weekly', 'monthly'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                  period === p ? 'bg-white text-charcoal-900 shadow-xs' : 'text-stone-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72">
          {activeSeries.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-stone-400">
              No revenue data for this timeframe yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#78716C' }} />
                <YAxis tick={{ fontSize: 11, fill: '#78716C' }} />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'revenue' ? formatCurrency(value) : value,
                    name === 'revenue' ? 'Revenue' : 'Orders',
                  ]}
                />
                <Bar dataKey="revenue" fill="#F97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Popular Products & Order Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
          <h3 className="text-lg font-bold text-charcoal-900">Popular Dishes by Revenue</h3>
          <div className="h-72">
            {popularProducts.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-stone-400">
                No product sales data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={popularProducts} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={150}
                    tick={{ fontSize: 11, fill: '#181A1F' }}
                  />
                  <Tooltip formatter={(val) => [formatCurrency(val), 'Revenue']} />
                  <Bar dataKey="totalRevenue" fill="#181A1F" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
          <h3 className="text-lg font-bold text-charcoal-900">Order Status Distribution</h3>
          <div className="h-72">
            {statusDist.every((s) => s.count === 0) ? (
              <div className="h-full flex items-center justify-center text-sm text-stone-400">
                No orders recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDist.filter((s) => s.count > 0)}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={88}
                    label
                  >
                    {statusDist
                      .filter((s) => s.count > 0)
                      .map((entry, idx) => (
                        <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Category Performance Table */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4">
        <h3 className="text-lg font-bold text-charcoal-900">Category Performance</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryPerf.map((cat) => (
            <div
              key={cat.category}
              className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between"
            >
              <div>
                <p className="font-bold text-charcoal-900">{cat.category}</p>
                <p className="text-xs text-stone-500">{cat.totalQuantity} dishes sold</p>
              </div>
              <span className="font-extrabold text-brand-600">
                {formatCurrency(cat.totalRevenue)}
              </span>
            </div>
          ))}
          {categoryPerf.length === 0 && (
            <p className="text-sm text-stone-400">Category metrics will appear once orders are placed.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
