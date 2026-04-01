import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';

export default function OrderConfirmationPage() {
  const { state } = useLocation();
  const navigate  = useNavigate();
  const hasInit   = useRef(false);

  // Guard: if arrived without order state, send to home
  useEffect(() => {
    if (!state?.orderNumber && !hasInit.current) {
      navigate('/', { replace: true });
    }
    hasInit.current = true;
  }, [state, navigate]);

  if (!state?.orderNumber) return null;

  const { orderNumber, items = [], subtotal = 0, shipping } = state;

  return (
    <div className="min-h-screen bg-[#fafaf8] pt-28 pb-20">
      <div className="max-w-2xl mx-auto px-6 lg:px-0">

        {/* ── Hero ── */}
        <div className="text-center mb-14">
          {/* Animated checkmark */}
          <div className="relative inline-flex items-center justify-center mb-8">
            <div className="w-24 h-24 rounded-full bg-black flex items-center justify-center animate-[scale-in_0.5s_ease-out]">
              <CheckCircle2 className="w-12 h-12 text-white !stroke-[1.5]" style={{animation:'scale-in 0.5s ease-out'}} />
            </div>
            <div className="absolute inset-0 rounded-full bg-black/10 animate-ping" style={{animationDuration:'2s', animationIterationCount:1}} />
          </div>

          <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 mb-3">Order Confirmed</p>
          <h1 className="font-serif text-3xl md:text-4xl text-[#1a1a1a] font-light tracking-[0.06em] mb-3">
            Thank You
          </h1>
          <p className="text-gray-500 text-sm leading-relaxed max-w-sm mx-auto">
            Your order has been received and is being prepared with the utmost care.
          </p>

          {/* Order number badge */}
          <div className="inline-flex items-center gap-3 mt-6 bg-white border border-gray-200 px-6 py-3.5 shadow-sm">
            <Package className="w-4 h-4 text-gray-400 !stroke-[1.5]" />
            <span className="text-[10px] uppercase tracking-[0.3em] text-gray-500">Order</span>
            <span className="font-serif text-lg text-[#1a1a1a] font-light tracking-widest">
              #{orderNumber}
            </span>
          </div>
        </div>

        {/* ── Order Summary ── */}
        <div className="bg-white border border-gray-100 p-8 md:p-10 shadow-sm mb-8">
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-semibold text-[#1a1a1a] mb-6 pb-4 border-b border-gray-100">
            Order Summary
          </h2>

          {/* Items */}
          {items.length > 0 && (
            <div className="space-y-5 mb-6">
              {items.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="flex gap-4 items-center">
                  <div className="w-16 h-20 bg-gray-100 overflow-hidden shrink-0 rounded-sm">
                    {item.image && (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#1a1a1a] uppercase tracking-wide line-clamp-2 leading-snug">
                      {item.name}
                    </p>
                    {(item.color || item.size) && (
                      <p className="text-[10px] text-gray-400 mt-1">
                        {[item.color, item.size && `Size ${item.size}`].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-700 shrink-0">
                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Totals */}
          <div className="border-t border-gray-100 pt-5 space-y-3">
            <div className="flex justify-between text-xs text-gray-500">
              <span className="tracking-wider uppercase">Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="tracking-wider uppercase text-gray-500">Shipping</span>
              <span className="text-emerald-600">Complimentary</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-gray-200">
              <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#1a1a1a]">Total</span>
              <span className="font-serif text-xl font-light text-[#1a1a1a]">${subtotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* ── Shipping Address ── */}
        {shipping && (
          <div className="bg-white border border-gray-100 p-8 shadow-sm mb-10">
            <h2 className="text-[10px] uppercase tracking-[0.3em] font-semibold text-[#1a1a1a] mb-4 pb-4 border-b border-gray-100">
              Delivery Address
            </h2>
            <div className="text-sm text-gray-500 space-y-1 leading-relaxed">
              <p className="font-semibold text-[#1a1a1a]">{shipping.full_name}</p>
              <p>{shipping.address_line1}{shipping.address_line2 && `, ${shipping.address_line2}`}</p>
              <p>{shipping.city}, {shipping.postal_code}</p>
              <p>{shipping.country}</p>
            </div>
          </div>
        )}

        {/* ── What's next ── */}
        <div className="bg-[#1a1a1a] text-white p-8 mb-10">
          <h2 className="text-[10px] uppercase tracking-[0.3em] font-light text-white/50 mb-5">What Happens Next</h2>
          <div className="space-y-4">
            {[
              { step: '01', text: 'Order confirmation sent to your email' },
              { step: '02', text: 'Your pieces are carefully prepared and quality checked' },
              { step: '03', text: 'Shipped with complimentary luxury packaging' },
              { step: '04', text: 'Delivered to your door, typically within 3–5 business days' },
            ].map(({ step, text }) => (
              <div key={step} className="flex items-start gap-4">
                <span className="text-[10px] font-mono text-white/30 tracking-widest shrink-0 mt-0.5">{step}</span>
                <p className="text-sm text-white/70 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── CTA ── */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-3 bg-black text-white text-xs uppercase tracking-[0.25em] px-12 py-5 hover:bg-gray-900 transition-colors group"
          >
            Continue Shopping
            <ArrowRight className="w-4 h-4 !stroke-[1.5] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </div>
  );
}
