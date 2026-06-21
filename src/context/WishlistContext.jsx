import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!token) {
      setWishlistItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/wishlist/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load wishlist');
      const data = await res.json();
      setWishlistItems(data.products || []);
    } catch (err) {
      console.error('Failed to fetch wishlist:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  // ─── Toggle Wishlist ───────────────────────────────────────────────────────
  const toggleWishlist = async (product) => {
    if (!token) {
      window.dispatchEvent(new CustomEvent('pg:toast', {
        detail: { message: 'Sign in to save items to your wishlist', type: 'info' }
      }));
      window.dispatchEvent(new CustomEvent('pg:open-auth'));
      return;
    }

    const isWishlisted = wishlistItems.some(item => item.id === product.id);

    try {
      if (isWishlisted) {
        const res = await fetch(`${API}/wishlist/${product.id}/`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to remove');
        setWishlistItems(prev => prev.filter(item => item.id !== product.id));
        showToast('Removed from your wishlist');
      } else {
        const res = await fetch(`${API}/wishlist/`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ product_id: product.id })
        });
        if (!res.ok) throw new Error('Failed to add');
        setWishlistItems(prev => [...prev, product]);
        showToast('Added to your wishlist ♥');
      }
    } catch (err) {
      console.error('Wishlist toggle error:', err);
      showToast('Could not update wishlist.', 'error');
    }
  };

  const removeFromWishlist = async (id) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/wishlist/${id}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to remove');
      setWishlistItems(prev => prev.filter(item => item.id !== id));
      showToast('Removed from wishlist');
    } catch (err) {
      console.error('Wishlist removal error:', err);
    }
  };

  const isInWishlist = (id) => wishlistItems.some(item => item.id === id);

  return (
    <WishlistContext.Provider value={{ wishlistItems, toggleWishlist, removeFromWishlist, isInWishlist, loading, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return ctx;
}
