export const TAX_RATE = 0.08;
export const STANDARD_DELIVERY_FEE = 3.99;
export const FREE_DELIVERY_THRESHOLD = 40;

export const ORDER_STATUS_FLOW = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Delivered',
];

export const ORDER_STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-100 text-sky-800 border-sky-200',
  Preparing: 'bg-orange-100 text-orange-800 border-orange-200',
  Ready: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num);
};

export const formatDate = (dateValue, includeTime = true) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(includeTime
      ? {
          hour: '2-digit',
          minute: '2-digit',
        }
      : {}),
  });
};

export const resolveImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
    return imagePath;
  }
  const assetBase = process.env.REACT_APP_ASSET_URL || 'http://localhost:5000';
  return `${assetBase}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};

export const calculateCartTotals = (items = []) => {
  const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const subtotal = round(
    items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0)
  );
  const tax = round(subtotal * TAX_RATE);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const totalAmount = round(subtotal + tax + deliveryFee);

  return {
    subtotal,
    tax,
    deliveryFee,
    totalAmount,
  };
};
