const TAX_RATE = 0.08;
const STANDARD_DELIVERY_FEE = 3.99;
const FREE_DELIVERY_THRESHOLD = 40;

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

const ALLOWED_STATUS_TRANSITIONS = {
  Pending: ['Preparing', 'Ready', 'Delivered', 'Confirmed', 'Cancelled'],
  Confirmed: ['Preparing', 'Ready', 'Delivered', 'Cancelled'],
  Preparing: ['Ready', 'Delivered', 'Cancelled'],
  Ready: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

const roundCurrency = (amount) => Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

const calculateOrderTotals = (items) => {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0)
  );
  const tax = roundCurrency(subtotal * TAX_RATE);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : STANDARD_DELIVERY_FEE;
  const totalAmount = roundCurrency(subtotal + tax + deliveryFee);

  return {
    subtotal,
    tax,
    deliveryFee,
    totalAmount,
  };
};

const isValidStatusTransition = (currentStatus, nextStatus) => {
  if (!ORDER_STATUSES.includes(nextStatus)) {
    return false;
  }
  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
};

module.exports = {
  TAX_RATE,
  STANDARD_DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  ORDER_STATUSES,
  ALLOWED_STATUS_TRANSITIONS,
  roundCurrency,
  calculateOrderTotals,
  isValidStatusTransition,
};
