const mongoose = require('mongoose');
const Order = require('../models/Order');
const Food = require('../models/Food');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  ORDER_STATUSES,
  ALLOWED_STATUS_TRANSITIONS,
  calculateOrderTotals,
  isValidStatusTransition,
} = require('../utils/orderPricing');

const createOrder = asyncHandler(async (req, res) => {
  const {
    items,
    customerName,
    deliveryAddress,
    phone,
    notes,
    paymentMethod = 'Cash on Delivery',
  } = req.body;

  if (paymentMethod !== 'Cash on Delivery') {
    throw new ApiError(400, 'Currently only Cash on Delivery is supported.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Your cart is empty. Add at least one item to place an order.');
  }

  const mergedQuantities = new Map();
  for (const entry of items) {
    const foodId = entry.foodId || entry.food || entry._id;
    const qty = parseInt(entry.quantity, 10);

    if (!foodId || !mongoose.Types.ObjectId.isValid(foodId)) {
      throw new ApiError(400, 'One or more food items have an invalid product ID.');
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new ApiError(400, 'Item quantity must be between 1 and 50.');
    }

    const key = String(foodId);
    mergedQuantities.set(key, (mergedQuantities.get(key) || 0) + qty);
  }

  const foodIds = Array.from(mergedQuantities.keys());
  const dbFoods = await Food.find({ _id: { $in: foodIds } }).lean();
  const foodMap = new Map(dbFoods.map((f) => [String(f._id), f]));

  const verifiedItems = [];
  for (const [foodId, quantity] of mergedQuantities.entries()) {
    const dbFood = foodMap.get(foodId);
    if (!dbFood) {
      throw new ApiError(404, 'One of the selected menu items could not be found.');
    }
    if (!dbFood.isAvailable) {
      throw new ApiError(400, `"${dbFood.name}" is currently unavailable for ordering.`);
    }

    verifiedItems.push({
      food: dbFood._id,
      name: dbFood.name,
      price: dbFood.price, // Strictly use database price, never client price
      quantity,
      image: dbFood.image || '',
    });
  }

  const totals = calculateOrderTotals(verifiedItems);

  const order = await Order.create({
    user: req.user._id,
    customerName: customerName?.trim() || req.user.fullName,
    items: verifiedItems,
    subtotal: totals.subtotal,
    tax: totals.tax,
    deliveryFee: totals.deliveryFee,
    totalAmount: totals.totalAmount,
    deliveryAddress: deliveryAddress.trim(),
    phone: phone.trim(),
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Pending',
    orderStatus: 'Pending',
    notes: notes ? notes.trim() : '',
  });

  // Increment orderCount popularity metrics for ordered items
  await Promise.all(
    verifiedItems.map((item) =>
      Food.findByIdAndUpdate(item.food, { $inc: { orderCount: item.quantity } })
    )
  );

  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    order,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    orders,
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'fullName email phone')
    .lean();

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isOwner = String(order.user?._id || order.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to view this order.');
  }

  res.status(200).json({
    success: true,
    order,
  });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { search = '', status = '', page = 1, limit = 20 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const filter = {};
  if (status && ORDER_STATUSES.includes(status)) {
    filter.orderStatus = status;
  }

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: regex },
      { customerName: regex },
      { phone: regex },
      { deliveryAddress: regex },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    orders,
    allowedTransitions: ALLOWED_STATUS_TRANSITIONS,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!ORDER_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid order status "${status}".`);
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (order.orderStatus === status) {
    return res.status(200).json({
      success: true,
      message: `Order is already marked as ${status}.`,
      order,
    });
  }

  if (!isValidStatusTransition(order.orderStatus, status)) {
    const allowed = ALLOWED_STATUS_TRANSITIONS[order.orderStatus] || [];
    throw new ApiError(
      400,
      allowed.length > 0
        ? `Cannot change order status from "${order.orderStatus}" to "${status}". Allowed transitions: ${allowed.join(', ')}.`
        : `Order is already "${order.orderStatus}" and cannot be modified.`
    );
  }

  order.orderStatus = status;
  if (status === 'Delivered') {
    order.paymentStatus = 'Paid';
  }

  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('user', 'fullName email')
    .lean();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${status}.`,
    order: populatedOrder,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
