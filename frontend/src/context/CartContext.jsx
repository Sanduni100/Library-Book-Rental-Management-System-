import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartApi } from '../api/index.js';
import { MAX_QTY, STORAGE_KEYS } from '../constants/index.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const EMPTY_CART = { items: [], totalItems: 0, totalFee: 0 };

const readGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.guestCart)) || [];
  } catch {
    return [];
  }
};
const writeGuestCart = (items) => localStorage.setItem(STORAGE_KEYS.guestCart, JSON.stringify(items));
const guestLineId = (item) => `${item.bookId}:${item.format}`;

/**
 * Logged-in users: the cart lives on the server (saved per user).
 * Guests: the cart lives in localStorage, is priced through POST /cart/preview,
 * and is merged into the server cart as soon as they log in.
 */
export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      if (user) {
        setCart(await cartApi.get());
      } else {
        const guest = readGuestCart();
        setCart(guest.length ? await cartApi.preview(guest) : EMPTY_CART);
      }
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // On login: merge any guest items, then load the saved cart
  useEffect(() => {
    if (authLoading) return;
    (async () => {
      if (user) {
        const guest = readGuestCart();
        if (guest.length) {
          try {
            await cartApi.merge(guest);
          } catch {
            /* the saved cart still loads below */
          }
          localStorage.removeItem(STORAGE_KEYS.guestCart);
        }
      }
      await refresh();
    })();
  }, [user, authLoading, refresh]);

  const add = useCallback(
    async (book, format, quantity = 1) => {
      if (user) {
        setCart(await cartApi.addItem(book._id, format, quantity));
        return;
      }
      if (book.availableCopies < 1) throw new Error('This book has no copies available right now');
      const guest = readGuestCart();
      const existing = guest.find((i) => i.bookId === book._id && i.format === format);
      const limit = Math.min(MAX_QTY, book.availableCopies);
      const next = (existing?.quantity || 0) + quantity;
      if (next > limit) throw new Error(`You can rent at most ${limit} copies of this book`);
      if (existing) existing.quantity = next;
      else guest.push({ bookId: book._id, format, quantity });
      writeGuestCart(guest);
      await refresh();
    },
    [user, refresh]
  );

  const setQuantity = useCallback(
    async (line, quantity) => {
      if (user) {
        setCart(await cartApi.updateItem(line.id, quantity));
        return;
      }
      writeGuestCart(readGuestCart().map((i) => (guestLineId(i) === line.id ? { ...i, quantity } : i)));
      await refresh();
    },
    [user, refresh]
  );

  const remove = useCallback(
    async (line) => {
      if (user) {
        setCart(await cartApi.removeItem(line.id));
        return;
      }
      writeGuestCart(readGuestCart().filter((i) => guestLineId(i) !== line.id));
      await refresh();
    },
    [user, refresh]
  );

  const value = useMemo(
    () => ({ cart, loading, add, setQuantity, remove, refresh }),
    [cart, loading, add, setQuantity, remove, refresh]
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
