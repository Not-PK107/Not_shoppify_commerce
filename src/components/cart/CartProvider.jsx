"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useTransition,
} from "react";
import {
  addItemAction,
  removeItemAction,
  updateItemQuantityAction,
} from "@/app/actions/cart";

const CartContext = createContext(null);

export function CartProvider({ initialCart = null, children }) {
  const [cart, setCart] = useState(initialCart);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();
  const [pendingLineId, setPendingLineId] = useState(null);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback((merchandiseId, quantity = 1) => {
    setError(null);
    startTransition(async () => {
      const result = await addItemAction({ merchandiseId, quantity });
      if (result.ok) {
        setCart(result.cart);
        setIsOpen(true);
      } else {
        setError(result.error || "Failed to add item to cart.");
        setIsOpen(true);
      }
    });
  }, []);

  const updateQuantity = useCallback((lineId, quantity) => {
    setError(null);
    setPendingLineId(lineId);
    startTransition(async () => {
      try {
        const result = await updateItemQuantityAction({ lineId, quantity });
        if (result.ok) {
          setCart(result.cart);
        } else {
          setError(result.error || "Failed to update quantity.");
        }
      } finally {
        setPendingLineId(null);
      }
    });
  }, []);

  const removeItem = useCallback((lineId) => {
    setError(null);
    setPendingLineId(lineId);
    startTransition(async () => {
      try {
        const result = await removeItemAction({ lineId });
        if (result.ok) {
          setCart(result.cart);
        } else {
          setError(result.error || "Failed to remove item.");
        }
      } finally {
        setPendingLineId(null);
      }
    });
  }, []);

  const totalQuantity = cart?.totalQuantity ?? 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        totalQuantity,
        isOpen,
        setIsOpen,
        openCart,
        closeCart,
        isPending,
        pendingLineId,
        error,
        clearError,
        addItem,
        updateQuantity,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
