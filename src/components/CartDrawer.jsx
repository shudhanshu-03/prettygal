import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function CartDrawer() {
  const { items, itemCount, subtotal, cartOpen, setCartOpen, removeItem, updateQty, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleRemove = (item) => {
    removeItem(item.id);
    showToast(`${item.name.slice(0, 32)}${item.name.length > 32 ? '…' : ''} removed`);
  };

  return (
    <div
      className={`fixed inset-0 z-[80] transition-opacity duration-500 ${
        cartOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-pg-onyx/40 backdrop-blur-md"
        onClick={() => setCartOpen(false)}
      />

      {/* Drawer */}
      <div
        className={`absolute right-0 top-0 h-full w-[480px] max-w-[95vw] bg-pg-pearl shadow-2xl flex flex-col transition-transform duration-700 ease-out border-l border-white/40 ${
          cartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-10 py-10 border-b border-white/40 shrink-0">
          <div className="flex items-center gap-4">
            <ShoppingBag className="w-5 h-5 !stroke-2 text-pg-onyx" />
            <h2 className="text-xl font-serif tracking-[0.1em] uppercase text-pg-onyx">
              Le Sac <span className="italic font-light opacity-60 lowercase">de shopping</span>
            </h2>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="p-2 -mr-2 text-pg-onyx hover:text-pg-gold transition-colors duration-300"
            aria-label="Close cart"
          >
            <X className="w-6 h-6 !stroke-[1.5]" />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="flex-grow overflow-y-auto custom-scrollbar">
          {items.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center h-full px-8 text-center gap-6 pb-20">
              <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-gray-300 !stroke-[1]" />
              </div>
              <div>
                <p className="font-serif text-lg tracking-wide text-gray-800 mb-2">Your bag is empty</p>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Discover our latest collections and add your favourite pieces.
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="mt-2 text-sm uppercase tracking-[0.2em] font-semibold pb-1 border-b border-black hover:opacity-60 transition-opacity"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            /* Cart Items */
            <div className="px-8 py-6 space-y-6">
              {items.map(item => (
                <div key={item.id} className="flex gap-5 group">
                  {/* Product Image */}
                  <Link
                    to={`/products/${item.id}`}
                    onClick={() => setCartOpen(false)}
                    className="shrink-0 w-[90px] h-[110px] bg-gray-50 overflow-hidden rounded-sm"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-grow min-w-0 flex flex-col justify-between py-1">
                    <div>
                      <Link
                        to={`/products/${item.id}`}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold tracking-wide text-[#222] uppercase line-clamp-2 hover:opacity-60 transition-opacity leading-snug"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">
                        ${parseFloat(item.price).toFixed(2)}
                      </p>
                    </div>

                    {/* Qty Controls + Remove */}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-gray-200 rounded-sm">
                        <button
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-black hover:bg-gray-50 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5 !stroke-2" />
                        </button>
                        <span className="w-8 h-8 flex items-center justify-center text-sm font-semibold text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-black hover:bg-gray-50 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5 !stroke-2" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemove(item)}
                        className="text-gray-300 hover:text-red-400 transition-colors p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4 !stroke-[1.5]" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Footer (only when items exist) ── */}
        {items.length > 0 && (
          <div className="shrink-0 border-t border-gray-100 px-8 py-7 space-y-5 bg-white">
            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.2em] text-gray-500 font-semibold">
                Subtotal
              </span>
              <span className="text-lg font-serif font-light tracking-wide text-black">
                ${subtotal.toFixed(2)}
              </span>
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed">
              Taxes and shipping calculated at checkout.
              <br />Complimentary delivery on all orders.
            </p>

            {/* CTA Buttons */}
            <div className="space-y-4">
              <button
                className="w-full bg-pg-onyx text-white text-[10px] font-bold uppercase tracking-[0.4em] py-5 flex items-center justify-center gap-3 hover:bg-pg-gold transition-all duration-500 shadow-xl"
                onClick={() => { setCartOpen(false); navigate('/cart'); }}
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4 !stroke-2" />
              </button>
              <button
                onClick={clearCart}
                className="w-full text-[10px] text-pg-onyx/40 font-bold uppercase tracking-[0.2em] hover:text-pg-onyx transition-colors py-1"
              >
                Clear Entire Bag
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
