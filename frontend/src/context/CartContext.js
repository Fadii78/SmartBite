import React, { createContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { calculateCartTotals } from '../utils/formatters';

export const CartContext = createContext(null);

const CART_STORAGE_KEY = 'smartbite_cart';

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (food, quantity = 1) => {
    if (!food || !food._id) return;
    if (food.isAvailable === false) {
      toast.error('This dish is currently unavailable.');
      return;
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    setItems((prev) => {
      const existing = prev.find((item) => item.foodId === food._id);
      if (existing) {
        return prev.map((item) =>
          item.foodId === food._id
            ? { ...item, quantity: Math.min(50, item.quantity + qty) }
            : item
        );
      }
      return [
        ...prev,
        {
          foodId: food._id,
          name: food.name,
          price: Number(food.price),
          image: food.image || '',
          categoryName: food.category?.name || '',
          quantity: qty,
        },
      ];
    });

    toast.success(`${food.name} added to cart`);
  };

  const removeItem = (foodId) => {
    setItems((prev) => prev.filter((item) => item.foodId !== foodId));
  };

  const updateQuantity = (foodId, nextQuantity) => {
    if (nextQuantity <= 0) {
      removeItem(foodId);
      return;
    }
    const clamped = Math.min(50, Math.max(1, nextQuantity));
    setItems((prev) =>
      prev.map((item) =>
        item.foodId === foodId ? { ...item, quantity: clamped } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totals = useMemo(() => calculateCartTotals(items), [items]);
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        ...totals,
        isCartOpen,
        setIsCartOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
