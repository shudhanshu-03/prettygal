import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, ChevronRight } from 'lucide-react';

export default function CartPage() {
  const { items, subtotal, updateQty, removeItem, setCartOpen } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const shipping = 0;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    if (user) {
      navigate('/checkout');
    } else {
      // Open auth drawer — store redirect intent
      sessionStorage.setItem('pg_post_login_redirect', '/checkout');
      setCartOpen(false); // just in case
      // Open auth drawer via a custom event the Navbar listens to
      window.dispatchEvent(new CustomEvent('pg:open-auth'));
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf8] pt-28 pb-20">
      {/* ── Page Header ── */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-400 tracking-[0.15em] uppercase mb-8">
          <Link to="/" className="hover:text-gray-700 transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-700">Shopping Bag</span>
        </nav>
        <h1 className="font-serif text-3xl md:text-4xl tracking-[0.08em] text-[#1a1a1a] font-light">
          Your Shopping Bag
        </h1>
        {items.length > 0 && (
          <p className="text-sm text-gray-400 tracking-[0.1em] mt-2">
            {items.reduce((s, i) => s + i.quantity, 0)} item{items.reduce((s, i) => s + i.quantity, 0) !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        /* ── Empty State ── */
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 rounded-full bg-white border border-gray-100 flex items-center justify-center mb-8 shadow-sm">
              <ShoppingBag className="w-10 h-10 text-gray-200 !stroke-[1]" />
            </div>
            <h2 className="font-serif text-2xl tracking-wide text-gray-700 mb-3 font-light">Your bag is empty</h2>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs mb-10">
              Discover our latest collections and add your favourite pieces.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-3 bg-black text-white text-xs uppercase tracking-[0.25em] px-10 py-4 hover:bg-gray-900 transition-colors"
            >
              Continue Shopping
              <ArrowRight className="w-4 h-4 !stroke-[1.5]" />
            </Link>
          </div>
        </div>
      ) : (
        /* ── Cart Layout ── */
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 items-start">

            {/* ── Left: Item List ── */}
            <div className="space-y-0">
              {/* Header row */}
              <div className="hidden md:grid grid-cols-[1fr_120px_100px] gap-6 text-[10px] uppercase tracking-[0.25em] text-gray-400 pb-4 border-b border-gray-200">
                <span>Product</span>
                <span className="text-center">Quantity</span>
                <span className="text-right">Total</span>
              </div>

              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 md:grid-cols-[1fr_120px_100px] gap-6 items-center py-8 border-b border-gray-100 group"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  {/* Product info */}
                  <div className="flex gap-5">
                    <Link
                      to={`/products/${item.id}`}
                      className="shrink-0 w-[100px] h-[125px] bg-gray-100 overflow-hidden"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </Link>
                    <div className="flex flex-col justify-between py-1 min-w-0">
                      <div>
                        <Link
                          to={`/products/${item.id}`}
                          className="text-sm font-semibold tracking-wide text-[#1a1a1a] uppercase line-clamp-2 hover:opacity-60 transition-opacity leading-snug"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-gray-400 mt-2 font-light">
                          ${parseFloat(item.price).toFixed(2)}
                        </p>
                        <div className="flex gap-3 mt-3 flex-wrap">
                          {item.color && (
                            <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500 border border-gray-200 px-2.5 py-1">
                              {item.color}
                            </span>
                          )}
                          {item.size && (
                            <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500 border border-gray-200 px-2.5 py-1">
                              Size {item.size}
                            </span>
                          )}
                        </div>
                      </div>
                      {/* Mobile qty */}
                      <div className="flex items-center gap-4 mt-4 md:hidden">
                        <div className="flex items-center border border-gray-200">
                          <button
                            onClick={() => updateQty(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-50 transition-colors"
                          >
                            <Minus className="w-3 h-3 !stroke-2" />
                          </button>
                          <span className="w-10 h-8 flex items-center justify-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-50 transition-colors"
                          >
                            <Plus className="w-3 h-3 !stroke-2" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-gray-300 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4 !stroke-[1.5]" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Desktop qty */}
                  <div className="hidden md:flex flex-col items-center gap-3">
                    <div className="flex items-center border border-gray-200">
                      <button
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-50 transition-colors"
                      >
                        <Minus className="w-3 h-3 !stroke-2" />
                      </button>
                      <span className="w-10 h-8 flex items-center justify-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-50 transition-colors"
                      >
                        <Plus className="w-3 h-3 !stroke-2" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-300 hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5 !stroke-[1.5]" />
                    </button>
                  </div>

                  {/* Line total */}
                  <div className="hidden md:block text-right">
                    <span className="font-serif text-base font-light tracking-wide text-[#1a1a1a]">
                      ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}

              {/* Back to shopping */}
              <div className="pt-6">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-400 hover:text-gray-700 transition-colors"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </div>

            {/* ── Right: Order Summary ── */}
            <div className="lg:sticky lg:top-32">
              <div className="bg-white border border-gray-100 p-8 shadow-sm">
                <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-[#1a1a1a] mb-8 pb-4 border-b border-gray-100">
                  Order Summary
                </h2>

                {/* Item breakdown */}
                <div className="space-y-3 mb-6">
                  {items.map(item => (
                    <div key={item.id} className="flex justify-between items-start gap-4">
                      <span className="text-xs text-gray-500 leading-relaxed flex-1 min-w-0">
                        {item.name}
                        <span className="text-gray-300 ml-1">×{item.quantity}</span>
                      </span>
                      <span className="text-xs text-gray-700 font-medium shrink-0">
                        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-5 space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-xs text-gray-400 tracking-wider uppercase">Subtotal</span>
                    <span className="text-sm text-gray-700">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-gray-400 tracking-wider uppercase">Shipping</span>
                    <span className="text-xs text-emerald-600 tracking-wide">Complimentary</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-5 mb-8">
                  <div className="flex justify-between items-center">
                    <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#1a1a1a]">Total</span>
                    <span className="font-serif text-xl font-light text-[#1a1a1a]">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-black text-white text-xs uppercase tracking-[0.25em] py-5 flex items-center justify-center gap-3 hover:bg-gray-900 transition-colors group"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4 !stroke-[1.5] group-hover:translate-x-1 transition-transform" />
                </button>

                <p className="text-[10px] text-gray-400 text-center mt-4 leading-relaxed tracking-wide">
                  Complimentary delivery on all orders.<br />
                  Taxes included where applicable.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
