import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { supabase, getProductImageUrl } from '../lib/supabaseClient';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // ─── Fetch wishlist from Supabase ────────────────────────────────────────
  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setWishlistItems([]);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('wishlists')
        .select(`
          product_id,
          products (
            *,
            categories (name, slug)
          )
        `)
        .eq('user_id', user.id);

      if (error) throw error;
      
      const items = data.map(d => ({
        ...d.products,
        id: d.products.id,
        image: getProductImageUrl(d.products.image_url),
        category_name: d.products.categories?.name,
        category_slug: d.products.categories?.slug
      }));
      setWishlistItems(items);
    } catch (err) {
      console.error('Failed to fetch wishlist:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  // ─── Toggle Wishlist ───────────────────────────────────────────────────────
  const toggleWishlist = async (product) => {
    if (!user) {
      window.dispatchEvent(new CustomEvent('pg:toast', {
        detail: { message: 'Sign in to save items to your wishlist', type: 'info' }
      }));
      window.dispatchEvent(new CustomEvent('pg:open-auth'));
      return;
    }

    const isWishlisted = wishlistItems.some(item => item.id === product.id);

    try {
      if (isWishlisted) {
        // Remove
        const { error } = await supabase
          .from('wishlists')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', product.id);

        if (error) throw error;
        setWishlistItems(prev => prev.filter(item => item.id !== product.id));
        showToast('Removed from your wishlist');
      } else {
        // Add
        const { error } = await supabase
          .from('wishlists')
          .insert({ user_id: user.id, product_id: product.id });

        if (error) throw error;
        
        // Optimistic / re-fetch
        setWishlistItems(prev => [...prev, product]);
        showToast('Added to your wishlist ♥');
      }
    } catch (err) {
      console.error('Wishlist toggle error:', err);
      showToast('Could not update wishlist.', 'error');
    }
  };

  const removeFromWishlist = async (id) => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', id);

      if (error) throw error;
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
