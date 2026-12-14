import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'shopsphere_guest_cart';

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

function computeTotals(items) {
  let totalItems = 0;
  let totalAmount = 0;
  const formatted = items.map((item) => {
    const lineTotal = Number((item.product.price * item.quantity).toFixed(2));
    totalItems += item.quantity;
    totalAmount += lineTotal;
    return { ...item, lineTotal };
  });
  return {
    items: formatted,
    totalItems,
    totalAmount: Number(totalAmount.toFixed(2)),
  };
}

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { addToast } = useToast();
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalAmount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchServerCart = useCallback(async () => {
    setLoading(true);
    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const syncPayload = guestItems.map((item) => ({
          productId: item.product._id,
          quantity: item.quantity,
        }));
        const res = await api.post('/cart/sync', { items: syncPayload });
        localStorage.removeItem(GUEST_CART_KEY);
        setCart(res.data.data.cart);
      } else {
        const res = await api.get('/cart');
        setCart(res.data.data.cart);
      }
    } catch (err) {
      addToast(getErrorMessage(err, 'Failed to load cart'), 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (authLoading) return;
    if (isAuthenticated) {
      fetchServerCart();
    } else {
      setCart(computeTotals(readGuestCart()));
    }
  }, [isAuthenticated, authLoading, fetchServerCart]);

  const addToCart = async (product, quantity = 1) => {
    if (product.stock <= 0) {
      addToast('This product is out of stock.', 'error');
      return false;
    }

    if (isAuthenticated) {
      try {
        const res = await api.post('/cart', { productId: product._id, quantity });
        setCart(res.data.data.cart);
        addToast(`${product.name} added to cart`, 'success');
        return true;
      } catch (err) {
        addToast(getErrorMessage(err, 'Could not add item to cart'), 'error');
        return false;
      }
    }

    const guest = readGuestCart();
    const existing = guest.find((i) => i.product._id === product._id);
    const nextQty = existing ? existing.quantity + quantity : quantity;
    if (nextQty > product.stock) {
      addToast(`Only ${product.stock} unit(s) available in stock.`, 'error');
      return false;
    }
    if (existing) {
      existing.quantity = nextQty;
      existing.product = product;
    } else {
      guest.push({ product, quantity: nextQty });
    }
    writeGuestCart(guest);
    setCart(computeTotals(guest));
    addToast(`${product.name} added to cart`, 'success');
    return true;
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    if (isAuthenticated) {
      try {
        const res = await api.put(`/cart/${productId}`, { quantity });
        setCart(res.data.data.cart);
      } catch (err) {
        addToast(getErrorMessage(err, 'Could not update quantity'), 'error');
      }
      return;
    }

    const guest = readGuestCart();
    const existing = guest.find((i) => i.product._id === productId);
    if (!existing) return;
    if (quantity > existing.product.stock) {
      addToast(`Only ${existing.product.stock} unit(s) available in stock.`, 'error');
      return;
    }
    existing.quantity = quantity;
    writeGuestCart(guest);
    setCart(computeTotals(guest));
  };

  const removeFromCart = async (productId) => {
    if (isAuthenticated) {
      try {
        const res = await api.delete(`/cart/${productId}`);
        setCart(res.data.data.cart);
        addToast('Item removed from cart', 'info');
      } catch (err) {
        addToast(getErrorMessage(err, 'Could not remove item'), 'error');
      }
      return;
    }

    const next = readGuestCart().filter((i) => i.product._id !== productId);
    writeGuestCart(next);
    setCart(computeTotals(next));
    addToast('Item removed from cart', 'info');
  };

  const clearLocalCartState = () => {
    localStorage.removeItem(GUEST_CART_KEY);
    setCart({ items: [], totalItems: 0, totalAmount: 0 });
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        refreshCart: fetchServerCart,
        clearLocalCartState,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
