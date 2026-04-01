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
      className="group bg-white flex flex-col h-full transition-all duration-500 cursor-pointer relative"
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
          className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/80 backdrop-blur-md shadow-sm border border-white/50 transition-all duration-300 hover:scale-110 hover:bg-white flex items-center justify-center group/heart"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart 
            className={`w-4 h-4 transition-all duration-300 ${
              isWishlisted 
                ? 'fill-[#ff4b4b] text-[#ff4b4b] pg-heart-active' 
                : 'text-gray-400 group-hover/heart:text-gray-900'
            }`} 
            strokeWidth={isWishlisted ? 0 : 2}
          />
        </button>

        {/* Quick Add Overlay */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end justify-center pb-6">
          <button
            onClick={handleQuickAdd}
            className={`backdrop-blur-sm text-[10px] font-bold uppercase tracking-[0.2em] px-6 py-3 rounded-full shadow-sm transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 ${
              added
                ? 'bg-[#1a3a26] text-white'
                : 'bg-white/90 text-black hover:bg-black hover:text-white'
            }`}
          >
            {added ? (
              <span className="flex items-center gap-2">
                <Check className="w-3 h-3" strokeWidth={2.5} />
                Added
              </span>
            ) : (
              'Add to Bag'
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="pt-4 flex flex-col flex-grow text-center">
        <h3 className="text-sm font-medium text-gray-900 tracking-wide uppercase mb-1 group-hover:text-gray-600 transition-colors">
          {product.name}
        </h3>
        <p className="text-[11px] text-gray-400 italic mb-2 font-serif">
          {product.category_name || 'New Collection'}
        </p>
        <p className="text-sm font-semibold text-black tracking-wider mt-auto">
          ${parseFloat(product.price || 0).toFixed(2)}
        </p>
      </div>
    </Link>
  );
}
