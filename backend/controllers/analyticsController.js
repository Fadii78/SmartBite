const asyncHandler = require('../utils/asyncHandler');
const {
  getOverviewStats,
  getRevenueSeries,
  getPopularProductsAndCategories,
  getOrderStatusDistribution,
} = require('../services/analyticsService');

const getOverview = asyncHandler(async (req, res) => {
  const overview = await getOverviewStats();
  res.status(200).json({
    success: true,
    overview,
  });
});

const getRevenue = asyncHandler(async (req, res) => {
  const period = ['daily', 'weekly', 'monthly'].includes(req.query.period)
    ? req.query.period
    : 'daily';

  const [daily, weekly, monthly] = await Promise.all([
    getRevenueSeries('daily'),
    getRevenueSeries('weekly'),
    getRevenueSeries('monthly'),
  ]);

  res.status(200).json({
    success: true,
    activePeriod: period,
    series: period === 'weekly' ? weekly : period === 'monthly' ? monthly : daily,
    daily,
    weekly,
    monthly,
  });
});

const getPopularProducts = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 8));
  const data = await getPopularProductsAndCategories(limit);

  res.status(200).json({
    success: true,
    ...data,
  });
});

const getOrderStatus = asyncHandler(async (req, res) => {
  const distribution = await getOrderStatusDistribution();

  res.status(200).json({
    success: true,
    distribution,
  });
});

module.exports = {
  getOverview,
  getRevenue,
  getPopularProducts,
  getOrderStatus,
};
