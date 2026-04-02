import { createContext, useContext, useReducer, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { supabase, getProductImageUrl } from '../lib/supabaseClient';

// ─── Context ────────────────────────────────────────────────────────────────
const CartContext = createContext(null);

// ─── Reducer ────────────────────────────────────────────────────────────────
function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find(i => i.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.id === action.payload.id
              ? { ...i, quantity: i.quantity + (action.payload.quantity || 1) }
              : i
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: action.payload.quantity || 1 }],
      };
    }

    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => i.id !== action.payload) };

    case 'UPDATE_QTY': {
      if (action.payload.quantity < 1) {
        return { ...state, items: state.items.filter(i => i.id !== action.payload.id) };
      }
      return {
        ...state,
        items: state.items.map(i =>
          i.id === action.payload.id ? { ...i, quantity: action.payload.quantity } : i
        ),
      };
    }

    case 'CLEAR_CART':
      return { ...state, items: [] };

    case 'HYDRATE':
      return { ...state, items: action.payload };

    default:
      return state;
  }
}

// ─── Initial State ───────────────────────────────────────────────────────────
const initialState = { items: [] };

// ─── Provider ───────────────────────────────────────────────────────────────
export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [cartOpen, setCartOpen] = useState(false);
  const { user } = useAuth();

  const fetchDBCart = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          id, quantity, color, size,
          product_id,
          products (
            id, name, price, image_url,
            categories (name, slug)
          )
        `)
        .eq('user_id', user.id);

      if (error) throw error;

      const formattedItems = data.map(dbItem => {
        const prod = dbItem.products;
        return {
          ...prod,
          id: dbItem.product_id,
          cartItemId: dbItem.id,
          quantity: dbItem.quantity,
          color: dbItem.color,
          size: dbItem.size,
          image: prod ? getProductImageUrl(prod.image_url) : null,
          category_name: prod?.categories?.name,
          category_slug: prod?.categories?.slug
        };
      });

      dispatch({ type: 'HYDRATE', payload: formattedItems });
    } catch (err) {
      console.error("Cart fetch error", err);
    }
  }, [user]);

  // Handle Login Sync (Merge guest cart -> DB) and Hydrate
  useEffect(() => {
    const handleLoginSync = async () => {
      if (user) {
        try {
          const saved = localStorage.getItem('prettygal_cart');
          if (saved) {
            const localItems = JSON.parse(saved);
            if (localItems && localItems.length > 0) {
              const { data: existing } = await supabase.from('cart_items').select('product_id, quantity').eq('user_id', user.id);
              const existingMap = new Map(existing?.map(e => [e.product_id, e.quantity]) || []);
              
              for (const item of localItems) {
                if (existingMap.has(item.id)) {
                  await supabase.from('cart_items')
                    .update({ quantity: existingMap.get(item.id) + item.quantity })
                    .eq('user_id', user.id)
                    .eq('product_id', item.id);
                } else {
                  await supabase.from('cart_items').insert({
                    user_id: user.id,
                    product_id: item.id,
                    quantity: item.quantity,
                    color: item.color || item.selectedColor,
                    size: item.size || item.selectedSize
                  });
                }
              }
              localStorage.removeItem('prettygal_cart');
            }
          }
        } catch (e) {
          console.error('Merge error', e);
        }
        await fetchDBCart();
      } else {
        // Not logged in -> load from local
        try {
          const saved = localStorage.getItem('prettygal_cart');
          if (saved) {
            dispatch({ type: 'HYDRATE', payload: JSON.parse(saved) });
          } else {
            dispatch({ type: 'CLEAR_CART' });
          }
        } catch { /* ignore parse errors */ }
      }
    };
    handleLoginSync();
  }, [user, fetchDBCart]);

  // Persist to localStorage on every change IF NOT authenticated
  useEffect(() => {
    if (!user) {
      localStorage.setItem('prettygal_cart', JSON.stringify(state.items));
    }
  }, [state.items, user]);

  // Derived values
  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal  = state.items.reduce((sum, i) => sum + parseFloat(i.price || 0) * i.quantity, 0);

  // Actions
  const addItem = async (product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { ...product, quantity } });
    if (user) {
      const existing = state.items.find(i => i.id === product.id);
      if (existing) {
        await supabase.from('cart_items')
          .update({ quantity: existing.quantity + quantity })
          .eq('user_id', user.id)
          .eq('product_id', product.id);
      } else {
        await supabase.from('cart_items')
          .insert({
            user_id: user.id,
            product_id: product.id,
            quantity: quantity,
            color: product.selectedColor || product.color,
            size: product.selectedSize || product.size
          });
      }
    }
  };

  const removeItem = async (id) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
    if (user) {
      await supabase.from('cart_items').delete().eq('user_id', user.id).eq('product_id', id);
    }
  };

  const updateQty = async (id, quantity) => {
    dispatch({ type: 'UPDATE_QTY', payload: { id, quantity } });
    if (user) {
      if (quantity < 1) {
        await supabase.from('cart_items').delete().eq('user_id', user.id).eq('product_id', id);
      } else {
        await supabase.from('cart_items').update({ quantity }).eq('user_id', user.id).eq('product_id', id);
      }
    }
  };

  const clearCart = async () => {
    dispatch({ type: 'CLEAR_CART' });
    if (user) {
      await supabase.from('cart_items').delete().eq('user_id', user.id);
    }
  };

  return (
    <CartContext.Provider value={{
      items: state.items,
      itemCount,
      subtotal,
      cartOpen,
      setCartOpen,
      addItem,
      removeItem,
      updateQty,
      clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
