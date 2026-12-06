const Order = require('../models/Order');
const User = require('../models/User');
const Food = require('../models/Food');
const { ORDER_STATUSES, roundCurrency } = require('../utils/orderPricing');

const getOverviewStats = async () => {
  const [
    revenueAgg,
    statusCountsAgg,
    totalCustomers,
    totalFoodProducts,
    availableFoodProducts,
    recentOrders,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          nonCancelledOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$totalAmount' },
        },
      },
    ]),
    Order.aggregate([
      {
        $group: {
          _id: '$orderStatus',
          count: { $sum: 1 },
        },
      },
    ]),
    User.countDocuments({ role: 'customer' }),
    Food.countDocuments(),
    Food.countDocuments({ isAvailable: true }),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('user', 'fullName email')
      .lean(),
  ]);

  const statusMap = {};
  for (const status of ORDER_STATUSES) {
    statusMap[status] = 0;
  }
  let totalOrders = 0;
  for (const row of statusCountsAgg) {
    statusMap[row._id] = row.count;
    totalOrders += row.count;
  }

  const revenueSummary = revenueAgg[0] || {
    totalRevenue: 0,
    nonCancelledOrders: 0,
    averageOrderValue: 0,
  };

  return {
    totalRevenue: roundCurrency(revenueSummary.totalRevenue || 0),
    averageOrderValue: roundCurrency(revenueSummary.averageOrderValue || 0),
    totalOrders,
    totalCustomers,
    totalFoodProducts,
    availableFoodProducts,
    pendingOrders: statusMap.Pending || 0,
    activeOrders:
      (statusMap.Pending || 0) +
      (statusMap.Confirmed || 0) +
      (statusMap.Preparing || 0) +
      (statusMap.Ready || 0),
    completedOrders: statusMap.Delivered || 0,
    cancelledOrders: statusMap.Cancelled || 0,
    statusCounts: statusMap,
    recentOrders,
  };
};

const getRevenueSeries = async (period = 'daily') => {
  const now = new Date();
  let startDate;
  let format;

  if (period === 'monthly') {
    startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    format = '%Y-%m';
  } else if (period === 'weekly') {
    startDate = new Date(now.getTime() - 56 * 24 * 60 * 60 * 1000);
    format = '%G-W%V';
  } else {
    startDate = new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000);
    startDate.setHours(0, 0, 0, 0);
    format = '%Y-%m-%d';
  }

  const rows = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        orderStatus: { $ne: 'Cancelled' },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format,
            date: '$createdAt',
          },
        },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return rows.map((row) => ({
    label: row._id,
    revenue: roundCurrency(row.revenue),
    orders: row.orders,
  }));
};

const getPopularProductsAndCategories = async (limit = 8) => {
  const [popularProducts, categoryPerformance, allFoods] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.food',
          name: { $first: '$items.name' },
          image: { $first: '$items.image' },
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          orderAppearances: { $sum: 1 },
        },
      },
      { $sort: { totalQuantity: -1, totalRevenue: -1 } },
      { $limit: limit },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'foods',
          localField: 'items.food',
          foreignField: '_id',
          as: 'foodDoc',
        },
      },
      { $unwind: { path: '$foodDoc', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'categories',
          localField: 'foodDoc.category',
          foreignField: '_id',
          as: 'categoryDoc',
        },
      },
      { $unwind: { path: '$categoryDoc', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$categoryDoc.name', 'Other'] },
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]),
    Food.find({ isAvailable: true })
      .populate('category', 'name')
      .sort({ orderCount: 1, createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const formattedPopular = popularProducts.map((item) => ({
    _id: item._id,
    name: item.name,
    image: item.image,
    totalQuantity: item.totalQuantity,
    totalRevenue: roundCurrency(item.totalRevenue),
    orderAppearances: item.orderAppearances,
  }));

  const formattedCategories = categoryPerformance.map((cat) => ({
    category: cat._id,
    totalQuantity: cat.totalQuantity,
    totalRevenue: roundCurrency(cat.totalRevenue),
  }));

  const weakProducts = allFoods.map((food) => ({
    _id: food._id,
    name: food.name,
    category: food.category?.name || 'Uncategorized',
    price: food.price,
    orderCount: food.orderCount || 0,
  }));

  return {
    popularProducts: formattedPopular,
    categoryPerformance: formattedCategories,
    weakProducts,
  };
};

const getOrderStatusDistribution = async () => {
  const rows = await Order.aggregate([
    {
      $group: {
        _id: '$orderStatus',
        count: { $sum: 1 },
        revenue: { $sum: '$totalAmount' },
      },
    },
  ]);

  const rowMap = new Map(rows.map((r) => [r._id, r]));
  return ORDER_STATUSES.map((status) => {
    const match = rowMap.get(status);
    return {
      status,
      count: match ? match.count : 0,
      revenue: match ? roundCurrency(match.revenue) : 0,
    };
  });
};

const getAISalesFacts = async () => {
  const [overview, dailyRevenue, weeklyRevenue, productStats, statusDistribution] =
    await Promise.all([
      getOverviewStats(),
      getRevenueSeries('daily'),
      getRevenueSeries('weekly'),
      getPopularProductsAndCategories(5),
      getOrderStatusDistribution(),
    ]);

  return {
    generatedAt: new Date().toISOString(),
    totalRevenue: overview.totalRevenue,
    averageOrderValue: overview.averageOrderValue,
    totalOrders: overview.totalOrders,
    pendingOrders: overview.pendingOrders,
    completedOrders: overview.completedOrders,
    cancelledOrders: overview.cancelledOrders,
    totalCustomers: overview.totalCustomers,
    totalFoodProducts: overview.totalFoodProducts,
    popularProducts: productStats.popularProducts,
    weakProducts: productStats.weakProducts,
    categoryPerformance: productStats.categoryPerformance,
    statusDistribution,
    recentDailyRevenue: dailyRevenue.slice(-7),
    recentWeeklyRevenue: weeklyRevenue.slice(-4),
  };
};

module.exports = {
  getOverviewStats,
  getRevenueSeries,
  getPopularProductsAndCategories,
  getOrderStatusDistribution,
  getAISalesFacts,
};
