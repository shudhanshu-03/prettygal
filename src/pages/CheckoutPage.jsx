import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { Check, ChevronRight, Lock, CreditCard, MapPin, ClipboardList } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const STEPS = [
  { id: 1, label: 'Shipping',  icon: MapPin },
  { id: 2, label: 'Payment',   icon: CreditCard },
  { id: 3, label: 'Review',    icon: ClipboardList },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatCardNumber(val) {
  return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}
function formatExpiry(val) {
  const v = val.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 3) return `${v.slice(0, 2)}/${v.slice(2)}`;
  return v;
}

// ─── Step Indicator ───────────────────────────────────────────────────────────
function StepBar({ current }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-12">
      {STEPS.map((step, idx) => {
        const done    = current > step.id;
        const active  = current === step.id;
        const Icon    = step.icon;
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                  done   ? 'bg-black text-white'
                  : active ? 'bg-black text-white ring-4 ring-black/10'
                  : 'bg-gray-100 text-gray-400'
                }`}
              >
                {done ? <Check className="w-4 h-4 !stroke-2" /> : <Icon className="w-4 h-4 !stroke-[1.5]" />}
              </div>
              <span className={`mt-2 text-[9px] uppercase tracking-[0.2em] font-semibold ${
                active ? 'text-black' : done ? 'text-gray-400' : 'text-gray-300'
              }`}>
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`w-16 md:w-28 h-px mx-4 mb-5 transition-colors duration-500 ${
                current > step.id ? 'bg-black' : 'bg-gray-200'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Order Summary sidebar ────────────────────────────────────────────────────
function OrderSummary({ items, subtotal }) {
  const total = subtotal;
  return (
    <div className="bg-[#fafaf8] border border-gray-100 p-8">
      <h3 className="text-[10px] uppercase tracking-[0.3em] font-semibold text-gray-700 mb-6 pb-4 border-b border-gray-200">
        Order Summary
      </h3>
      <div className="space-y-4 mb-6 max-h-56 overflow-y-auto custom-scrollbar pr-1">
        {items.map(item => (
          <div key={item.id} className="flex gap-3 items-center">
            <div className="w-14 h-17 bg-gray-100 overflow-hidden shrink-0 rounded-sm" style={{height:'68px'}}>
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#1a1a1a] uppercase tracking-wide line-clamp-2 leading-snug">
                {item.name}
              </p>
              {(item.color || item.size) && (
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {[item.color, item.size && `Size ${item.size}`].filter(Boolean).join(' · ')}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                ${parseFloat(item.price).toFixed(2)} × {item.quantity}
              </p>
            </div>
            <p className="text-xs font-semibold text-gray-700 shrink-0">
              ${(parseFloat(item.price) * item.quantity).toFixed(2)}
            </p>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-200 pt-5 space-y-3">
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
          <span className="font-serif text-lg font-light text-[#1a1a1a]">${total.toFixed(2)}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-6 justify-center text-gray-400">
        <Lock className="w-3 h-3" />
        <span className="text-[10px] tracking-wider uppercase">Secure Checkout</span>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ── Shipping form ──────────────────────────────────────────────────────────
  const [shipping, setShipping] = useState({
    full_name:     user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '',
    email:         user?.email || '',
    phone:         '',
    address_line1: '',
    address_line2: '',
    city:          '',
    postal_code:   '',
    country:       '',
  });

  // ── Payment form ───────────────────────────────────────────────────────────
  const [payment, setPayment] = useState({
    card_number:    '',
    expiry:         '',
    cvv:            '',
    name_on_card:   '',
  });

  const [shippingErrors, setShippingErrors] = useState({});
  const [paymentErrors, setPaymentErrors]   = useState({});

  // ── Validation ─────────────────────────────────────────────────────────────
  const validateShipping = () => {
    const errs = {};
    if (!shipping.full_name.trim())     errs.full_name     = 'Full name is required';
    if (!shipping.email.trim())          errs.email         = 'Email is required';
    if (!shipping.address_line1.trim()) errs.address_line1 = 'Address is required';
    if (!shipping.city.trim())           errs.city          = 'City is required';
    if (!shipping.postal_code.trim())    errs.postal_code   = 'Postal code is required';
    if (!shipping.country.trim())        errs.country       = 'Country is required';
    setShippingErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validatePayment = () => {
    const errs = {};
    const raw = payment.card_number.replace(/\s/g, '');
    if (raw.length < 16)               errs.card_number  = 'Enter a valid 16-digit card number';
    if (payment.expiry.length < 5)     errs.expiry       = 'Enter expiry as MM/YY';
    if (payment.cvv.length < 3)        errs.cvv          = 'CVV must be 3–4 digits';
    if (!payment.name_on_card.trim())  errs.name_on_card = 'Name on card is required';
    setPaymentErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Step navigation ────────────────────────────────────────────────────────
  const nextStep = () => {
    setError('');
    if (step === 1 && !validateShipping()) return;
    if (step === 2 && !validatePayment())  return;
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevStep = () => {
    setError('');
    setStep(s => s - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const placeOrder = async () => {
    setLoading(true);
    setError('');
    try {
      if (!user) throw new Error('You must be logged in to place an order.');

      const last4 = payment.card_number.replace(/\s/g, '').slice(-4);
      const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const shippingCost = 0; // Complimentary shipping
      const totalCost = subtotal + shippingCost;

      // 1. Insert Order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          order_number: orderNumber,
          status: 'pending',
          full_name: shipping.full_name,
          email: shipping.email,
          phone: shipping.phone || null,
          address_line1: shipping.address_line1,
          address_line2: shipping.address_line2 || null,
          city: shipping.city,
          postal_code: shipping.postal_code,
          country: shipping.country,
          payment_last4: last4,
          subtotal: subtotal,
          shipping_cost: shippingCost,
          total: totalCost
        })
        .select()
        .single();
        
      if (orderError) throw orderError;
      
      // 2. Insert Order Items
      const orderItems = items.map(item => ({
        order_id: orderData.id,
        product_id: item.id,
        product_name: item.name,
        product_image_url: item.image || null,
        color: item.color || null,
        size: item.size || null,
        unit_price: parseFloat(item.price),
        quantity: item.quantity,
        line_total: parseFloat(item.price) * item.quantity
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      clearCart();
      navigate('/order-confirmation', {
        state: {
          orderNumber: orderNumber,
          orderId: orderData.id,
          items: items,
          subtotal: subtotal,
          shipping: shipping,
        },
        replace: true,
      });
    } catch (err) {
      setError(err.message || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  // ── Field helpers ──────────────────────────────────────────────────────────
  const fieldClass = (err) =>
    `w-full border ${err ? 'border-red-300 bg-red-50/40' : 'border-gray-200 bg-white'} px-4 py-3.5 text-sm text-[#1a1a1a] placeholder:text-gray-300 focus:outline-none focus:border-gray-700 transition-colors tracking-wide`;

  const labelClass = 'text-[10px] uppercase tracking-[0.2em] text-gray-500 font-semibold mb-1.5 block';

  return (
    <div className="min-h-screen bg-[#fafaf8] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">

        {/* Page title */}
        <div className="text-center mb-10">
          <h1 className="font-serif text-3xl md:text-4xl tracking-[0.08em] text-[#1a1a1a] font-light">
            Checkout
          </h1>
          <p className="text-xs text-gray-400 tracking-[0.15em] uppercase mt-2">
            Complete your luxury order
          </p>
        </div>

        {/* Step bar */}
        <StepBar current={step} />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-12 items-start">
          {/* ── Form Area ── */}
          <div>
            {/* ── STEP 1: Shipping ── */}
            {step === 1 && (
              <div className="bg-white border border-gray-100 p-8 md:p-10 shadow-sm">
                <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-[#1a1a1a] mb-8 pb-4 border-b border-gray-100 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  Shipping Information
                </h2>
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className={labelClass}>Full Name *</label>
                      <input
                        id="shipping-full-name"
                        className={fieldClass(shippingErrors.full_name)}
                        placeholder="Alexandra Fontaine"
                        value={shipping.full_name}
                        onChange={e => setShipping(s => ({ ...s, full_name: e.target.value }))}
                      />
                      {shippingErrors.full_name && <p className="text-red-400 text-xs mt-1">{shippingErrors.full_name}</p>}
                    </div>
                    <div>
                      <label className={labelClass}>Email Address *</label>
                      <input
                        id="shipping-email"
                        type="email"
                        className={fieldClass(shippingErrors.email)}
                        placeholder="alex@example.com"
                        value={shipping.email}
                        onChange={e => setShipping(s => ({ ...s, email: e.target.value }))}
                      />
                      {shippingErrors.email && <p className="text-red-400 text-xs mt-1">{shippingErrors.email}</p>}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Phone Number</label>
                    <input
                      id="shipping-phone"
                      className={fieldClass(false)}
                      placeholder="+1 (555) 000 0000"
                      value={shipping.phone}
                      onChange={e => setShipping(s => ({ ...s, phone: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Address Line 1 *</label>
                    <input
                      id="shipping-address1"
                      className={fieldClass(shippingErrors.address_line1)}
                      placeholder="123 Rue du Faubourg Saint-Honoré"
                      value={shipping.address_line1}
                      onChange={e => setShipping(s => ({ ...s, address_line1: e.target.value }))}
                    />
                    {shippingErrors.address_line1 && <p className="text-red-400 text-xs mt-1">{shippingErrors.address_line1}</p>}
                  </div>

                  <div>
                    <label className={labelClass}>Address Line 2</label>
                    <input
                      id="shipping-address2"
                      className={fieldClass(false)}
                      placeholder="Apartment, suite, floor (optional)"
                      value={shipping.address_line2}
                      onChange={e => setShipping(s => ({ ...s, address_line2: e.target.value }))}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="md:col-span-1">
                      <label className={labelClass}>City *</label>
                      <input
                        id="shipping-city"
                        className={fieldClass(shippingErrors.city)}
                        placeholder="Paris"
                        value={shipping.city}
                        onChange={e => setShipping(s => ({ ...s, city: e.target.value }))}
                      />
                      {shippingErrors.city && <p className="text-red-400 text-xs mt-1">{shippingErrors.city}</p>}
                    </div>
                    <div>
                      <label className={labelClass}>Postal Code *</label>
                      <input
                        id="shipping-postal"
                        className={fieldClass(shippingErrors.postal_code)}
                        placeholder="75008"
                        value={shipping.postal_code}
                        onChange={e => setShipping(s => ({ ...s, postal_code: e.target.value }))}
                      />
                      {shippingErrors.postal_code && <p className="text-red-400 text-xs mt-1">{shippingErrors.postal_code}</p>}
                    </div>
                    <div>
                      <label className={labelClass}>Country *</label>
                      <input
                        id="shipping-country"
                        className={fieldClass(shippingErrors.country)}
                        placeholder="France"
                        value={shipping.country}
                        onChange={e => setShipping(s => ({ ...s, country: e.target.value }))}
                      />
                      {shippingErrors.country && <p className="text-red-400 text-xs mt-1">{shippingErrors.country}</p>}
                    </div>
                  </div>
                </div>

                <button
                  onClick={nextStep}
                  className="mt-10 w-full bg-black text-white text-xs uppercase tracking-[0.25em] py-5 flex items-center justify-center gap-3 hover:bg-gray-900 transition-colors group"
                >
                  Continue to Payment
                  <ChevronRight className="w-4 h-4 !stroke-[1.5] group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            )}

            {/* ── STEP 2: Payment ── */}
            {step === 2 && (
              <div className="bg-white border border-gray-100 p-8 md:p-10 shadow-sm">
                <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-[#1a1a1a] mb-8 pb-4 border-b border-gray-100 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-gray-400" />
                  Payment Details
                </h2>

                {/* Mock notice */}
                <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-sm px-4 py-3.5 mb-8">
                  <Lock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 leading-relaxed">
                    <strong>Demo mode</strong> — This is a mock checkout. No real payment will be processed.
                    Enter any 16-digit number to proceed.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Card visual */}
                  <div className="relative h-44 rounded-lg bg-gradient-to-br from-[#1a1a1a] to-[#3a3a3a] p-6 text-white overflow-hidden mb-8 select-none">
                    <div className="absolute inset-0 opacity-10"
                      style={{backgroundImage:'radial-gradient(circle at 30% 50%, white 0%, transparent 60%), radial-gradient(circle at 80% 20%, white 0%, transparent 50%)'}}
                    />
                    <div className="flex justify-between items-start mb-8">
                      <span className="text-xs tracking-[0.3em] uppercase opacity-70 font-light">PrettyGal</span>
                      <div className="flex gap-1">
                        <div className="w-7 h-7 rounded-full bg-white/30" />
                        <div className="w-7 h-7 rounded-full bg-white/20 -ml-3" />
                      </div>
                    </div>
                    <p className="font-mono text-lg tracking-[0.2em] mb-4">
                      {payment.card_number || '•••• •••• •••• ••••'}
                    </p>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[8px] uppercase tracking-[0.3em] opacity-50 mb-0.5">Card Holder</p>
                        <p className="text-sm tracking-widest font-light">
                          {payment.name_on_card.toUpperCase() || 'YOUR NAME'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] uppercase tracking-[0.3em] opacity-50 mb-0.5">Expires</p>
                        <p className="text-sm tracking-widest font-light">{payment.expiry || 'MM/YY'}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Card Number *</label>
                    <input
                      id="payment-card-number"
                      className={fieldClass(paymentErrors.card_number)}
                      placeholder="1234 5678 9012 3456"
                      value={payment.card_number}
                      maxLength={19}
                      onChange={e => setPayment(p => ({ ...p, card_number: formatCardNumber(e.target.value) }))}
                    />
                    {paymentErrors.card_number && <p className="text-red-400 text-xs mt-1">{paymentErrors.card_number}</p>}
                  </div>

                  <div>
                    <label className={labelClass}>Name on Card *</label>
                    <input
                      id="payment-name"
                      className={fieldClass(paymentErrors.name_on_card)}
                      placeholder="Alexandra Fontaine"
                      value={payment.name_on_card}
                      onChange={e => setPayment(p => ({ ...p, name_on_card: e.target.value }))}
                    />
                    {paymentErrors.name_on_card && <p className="text-red-400 text-xs mt-1">{paymentErrors.name_on_card}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <label className={labelClass}>Expiry Date *</label>
                      <input
                        id="payment-expiry"
                        className={fieldClass(paymentErrors.expiry)}
                        placeholder="MM/YY"
                        value={payment.expiry}
                        maxLength={5}
                        onChange={e => setPayment(p => ({ ...p, expiry: formatExpiry(e.target.value) }))}
                      />
                      {paymentErrors.expiry && <p className="text-red-400 text-xs mt-1">{paymentErrors.expiry}</p>}
                    </div>
                    <div>
                      <label className={labelClass}>CVV *</label>
                      <input
                        id="payment-cvv"
                        type="password"
                        className={fieldClass(paymentErrors.cvv)}
                        placeholder="•••"
                        value={payment.cvv}
                        maxLength={4}
                        onChange={e => setPayment(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                      />
                      {paymentErrors.cvv && <p className="text-red-400 text-xs mt-1">{paymentErrors.cvv}</p>}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 mt-10">
                  <button
                    onClick={prevStep}
                    className="flex-1 border border-gray-200 text-gray-500 text-xs uppercase tracking-[0.2em] py-5 hover:border-gray-400 hover:text-gray-700 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={nextStep}
                    className="flex-[2] bg-black text-white text-xs uppercase tracking-[0.25em] py-5 flex items-center justify-center gap-3 hover:bg-gray-900 transition-colors group"
                  >
                    Review Order
                    <ChevronRight className="w-4 h-4 !stroke-[1.5] group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 3: Review & Place Order ── */}
            {step === 3 && (
              <div className="space-y-6">
                {/* Shipping recap */}
                <div className="bg-white border border-gray-100 p-8 shadow-sm">
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
                    <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-[#1a1a1a] flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      Delivering To
                    </h2>
                    <button
                      onClick={() => setStep(1)}
                      className="text-[10px] uppercase tracking-[0.2em] text-gray-400 hover:text-black border-b border-dashed border-gray-300 hover:border-black transition-colors"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1 leading-relaxed">
                    <p className="font-semibold text-[#1a1a1a]">{shipping.full_name}</p>
                    <p>{shipping.address_line1}{shipping.address_line2 && `, ${shipping.address_line2}`}</p>
                    <p>{shipping.city}, {shipping.postal_code}</p>
                    <p>{shipping.country}</p>
                    {shipping.phone && <p className="text-gray-400 text-xs">{shipping.phone}</p>}
                  </div>
                </div>

                {/* Payment recap */}
                <div className="bg-white border border-gray-100 p-8 shadow-sm">
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
                    <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-[#1a1a1a] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      Payment
                    </h2>
                    <button
                      onClick={() => setStep(2)}
                      className="text-[10px] uppercase tracking-[0.2em] text-gray-400 hover:text-black border-b border-dashed border-gray-300 hover:border-black transition-colors"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-7 bg-gray-100 rounded flex items-center justify-center">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-600">
                      •••• •••• •••• {payment.card_number.replace(/\s/g,'').slice(-4)}
                    </p>
                  </div>
                </div>

                {/* Items recap */}
                <div className="bg-white border border-gray-100 p-8 shadow-sm">
                  <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-[#1a1a1a] mb-5 pb-4 border-b border-gray-100 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-gray-400" />
                    Order Items
                  </h2>
                  <div className="space-y-5">
                    {items.map(item => (
                      <div key={item.id} className="flex gap-4 items-center">
                        <div className="w-16 h-20 bg-gray-100 overflow-hidden shrink-0 rounded-sm">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#1a1a1a] uppercase tracking-wide line-clamp-2">{item.name}</p>
                          {(item.color || item.size) && (
                            <p className="text-[10px] text-gray-400 mt-1">
                              {[item.color, item.size && `Size ${item.size}`].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold text-gray-700 shrink-0">
                          ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-100 text-red-600 text-xs px-4 py-3.5 rounded-sm">
                    {error}
                  </div>
                )}

                <div className="flex gap-4">
                  <button
                    onClick={prevStep}
                    disabled={loading}
                    className="flex-1 border border-gray-200 text-gray-500 text-xs uppercase tracking-[0.2em] py-5 hover:border-gray-400 hover:text-gray-700 transition-colors disabled:opacity-40"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={placeOrder}
                    disabled={loading}
                    className="flex-[2] bg-black text-white text-xs uppercase tracking-[0.25em] py-5 flex items-center justify-center gap-3 hover:bg-gray-900 transition-colors group disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Placing Order...
                      </>
                    ) : (
                      <>
                        Place Order
                        <Check className="w-4 h-4 !stroke-2" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Sidebar ── */}
          <div className="lg:sticky lg:top-32">
            <OrderSummary items={items} subtotal={subtotal} />
          </div>
        </div>
      </div>
    </div>
  );
}
