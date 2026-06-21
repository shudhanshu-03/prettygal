import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product }) {
  const { addItem, setCartOpen } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [added, setAdded] = useState(false);

  const isWishlisted = isInWishlist(product.id);

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();   // don't follow the <Link>
    e.stopPropagation();
    if (added) return;
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      setCartOpen(true);
    }, 750);
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="group bg-pg-pearl flex flex-col h-full transition-all duration-700 cursor-pointer relative"
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F9F9F9]">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ShoppingBag className="w-8 h-8 stroke-[1]" />
          </div>
        )}

        {/* Wishlist Heart Overlay */}
        <button
          onClick={handleWishlist}
          className="absolute top-4 right-4 z-10 p-3 rounded-full bg-white/20 backdrop-blur-md border border-white/30 transition-all duration-500 hover:scale-110 hover:bg-white flex items-center justify-center group/heart"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart 
            className={`w-3.5 h-3.5 transition-all duration-500 ${
              isWishlisted 
                ? 'fill-pg-gold text-pg-gold pg-heart-active' 
                : 'text-white/40 group-hover/heart:text-pg-onyx'
            }`} 
            strokeWidth={isWishlisted ? 0 : 2}
          />
        </button>

        {/* Quick Add Overlay */}
        <div className="absolute inset-0 bg-pg-onyx/0 group-hover:bg-pg-onyx/20 transition-all duration-700 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <button
            onClick={handleQuickAdd}
            className={`backdrop-blur-xl text-[9px] font-bold uppercase tracking-[0.3em] px-10 py-4 shadow-2xl transition-all duration-500 transform translate-y-8 group-hover:translate-y-0 border border-white/40 ${
              added
                ? 'bg-pg-gold text-white border-pg-gold'
                : 'bg-white/10 text-white hover:bg-white hover:text-pg-onyx'
            }`}
          >
            {added ? (
              <span className="flex items-center gap-2">
                <Check className="w-3" strokeWidth={3} />
                Added
              </span>
            ) : (
              'Quick Add'
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="pt-4 flex flex-col flex-grow text-center">
        <h3 className="text-[11px] font-bold text-pg-onyx tracking-[0.2em] uppercase mb-1 group-hover:text-pg-gold transition-colors duration-500">
          {product.name}
        </h3>
        <p className="text-[10px] text-pg-onyx/40 uppercase tracking-[0.1em] mb-4">
          {product.category_name || 'Design Collection'}
        </p>
        <p className="text-[12px] font-serif italic text-pg-onyx/80 tracking-widest mt-auto border-t border-pg-onyx/5 pt-4">
          ${parseFloat(product.price || 0).toFixed(2)}
        </p>
      </div>
    </Link>
  );
}
