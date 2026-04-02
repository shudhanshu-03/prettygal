import { useState, useEffect, useCallback } from 'react';
import {
  User, ShoppingBag, Heart, Settings, LogOut,
  ChevronDown, ChevronUp, Check, X, Edit2,
  Package, MapPin, CreditCard, Clock,
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { SkeletonOrderRow } from '../components/Skeletons';
import { supabase } from '../lib/supabaseClient';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

/* ── Status badge colours ─────────────────────────────────────────────────── */
const STATUS = {
  pending:   { label: 'Pending',   cls: 'bg-amber-50   text-amber-700  border-amber-200'  },
  confirmed: { label: 'Confirmed', cls: 'bg-blue-50    text-blue-700   border-blue-200'   },
  shipped:   { label: 'Shipped',   cls: 'bg-violet-50  text-violet-700 border-violet-200' },
  delivered: { label: 'Delivered', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-red-50     text-red-700    border-red-200'    },
};

/* ── Helpers ─────────────────────────────────────────────────────────────── */
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}
function fmtPrice(val) {
  return `$${parseFloat(val).toFixed(2)}`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   PROFILE TAB
═══════════════════════════════════════════════════════════════════════════ */
function ProfileTab({ user, token, updateProfile }) {
  const [editing, setEditing]     = useState(false);
  const [firstName, setFirstName] = useState(user.first_name || '');
  const [lastName, setLastName]   = useState(user.last_name  || '');
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [saved, setSaved]         = useState(false);
  const { showToast } = useToast();

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      await updateProfile({ firstName, lastName });
      setSaved(true);
      setEditing(false);
      showToast('Profile updated successfully ✓');
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFirstName(user.first_name || '');
    setLastName(user.last_name   || '');
    setEditing(false);
    setError('');
  };

  const initials = `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase();

  return (
    <div className="max-w-xl">
      {/* Avatar */}
      <div className="flex items-center gap-6 mb-10">
        <div className="w-20 h-20 rounded-full bg-black flex items-center justify-center text-white text-2xl font-light tracking-widest shrink-0 select-none">
          {initials}
        </div>
        <div>
          <p className="text-xl font-serif tracking-wide">{user.first_name} {user.last_name}</p>
          <p className="text-sm text-gray-500 mt-1 tracking-wide">{user.email}</p>
        </div>
      </div>

      {/* Success banner */}
      {saved && (
        <div className="flex items-center gap-2 mb-6 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm tracking-wide">
          <Check className="w-4 h-4 shrink-0" />
          Profile updated successfully.
        </div>
      )}

      {/* Fields */}
      <div className="border border-gray-100 divide-y divide-gray-100">
        {/* First name */}
        <div className="px-6 py-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-400 mb-1">First Name</p>
            {editing ? (
              <input
                className="w-full border-b border-gray-300 focus:border-black outline-none py-1 text-sm bg-transparent tracking-wide"
                value={firstName}
                onChange={e => setFirstName(e.target.value)}
              />
            ) : (
              <p className="text-sm tracking-wide text-gray-800">{user.first_name || '—'}</p>
            )}
          </div>
        </div>

        {/* Last name */}
        <div className="px-6 py-5 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-400 mb-1">Last Name</p>
            {editing ? (
              <input
                className="w-full border-b border-gray-300 focus:border-black outline-none py-1 text-sm bg-transparent tracking-wide"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
              />
            ) : (
              <p className="text-sm tracking-wide text-gray-800">{user.last_name || '—'}</p>
            )}
          </div>
        </div>

        {/* Email — read-only */}
        <div className="px-6 py-5">
          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-400 mb-1">Email Address</p>
          <p className="text-sm tracking-wide text-gray-500">{user.email}</p>
          <p className="text-[10px] text-gray-400 mt-1">Email cannot be changed here.</p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <p className="mt-3 text-xs text-red-600 tracking-wide">{error}</p>
      )}

      {/* Action buttons */}
      <div className="mt-6 flex items-center gap-4">
        {editing ? (
          <>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-3 bg-black text-white text-xs font-semibold tracking-[0.2em] uppercase hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              Save Changes
            </button>
            <button
              onClick={handleCancel}
              className="px-6 py-3 border border-gray-300 text-xs font-semibold tracking-[0.2em] uppercase hover:border-black transition-colors text-gray-600 hover:text-black"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase border-b border-black pb-0.5 hover:text-gray-600 hover:border-gray-600 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ORDER ROW (expandable)
═══════════════════════════════════════════════════════════════════════════ */
function OrderRow({ order }) {
  const [open, setOpen] = useState(false);
  const s = STATUS[order.status] || STATUS.pending;

  return (
    <div className="border border-gray-100 mb-3 last:mb-0">
      {/* Summary row */}
      <button
        className="w-full text-left px-6 py-5 flex items-center gap-4 hover:bg-gray-50 transition-colors group"
        onClick={() => setOpen(v => !v)}
      >
        {/* Order # + date */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gray-900 mb-0.5">
            Order #{String(order.id).padStart(5, '0')}
          </p>
          <p className="text-[11px] text-gray-400 tracking-wide">{fmtDate(order.created_at)}</p>
        </div>

        {/* Items count */}
        <div className="hidden sm:block text-center shrink-0">
          <p className="text-xs font-semibold">{order.items?.length ?? 0}</p>
          <p className="text-[10px] text-gray-400 tracking-wide uppercase mt-0.5">Items</p>
        </div>

        {/* Total */}
        <div className="text-right shrink-0">
          <p className="text-sm font-semibold tracking-wide">{fmtPrice(order.total)}</p>
        </div>

        {/* Status badge */}
        <div className="shrink-0">
          <span className={`inline-block px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase border rounded-full ${s.cls}`}>
            {s.label}
          </span>
        </div>

        {/* Chevron */}
        <div className="shrink-0 text-gray-400 group-hover:text-black transition-colors">
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Expanded detail */}
      {open && (
        <div className="border-t border-gray-100 px-6 py-6 bg-[#fafafa] animate-fadeIn">
          {/* Items list */}
          <div className="space-y-4 mb-6">
            {order.items?.map(item => (
              <div key={item.id} className="flex items-start gap-4">
                {/* Image */}
                <div className="w-16 h-20 shrink-0 bg-gray-100 overflow-hidden">
                  {item.product_image_url ? (
                    <img
                      src={item.product_image_url}
                      alt={item.product_name}
                      className="w-full h-full object-cover mix-blend-multiply"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <Package className="w-5 h-5" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold tracking-wide text-gray-900 line-clamp-2">{item.product_name}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1">
                    {item.size  && <span className="text-[11px] text-gray-500">Size: {item.size}</span>}
                    {item.color && <span className="text-[11px] text-gray-500">Color: {item.color}</span>}
                    <span className="text-[11px] text-gray-500">Qty: {item.quantity}</span>
                  </div>
                  <p className="text-sm text-gray-700 mt-1 font-medium">{fmtPrice(item.unit_price)}</p>
                </div>

                {/* Line total */}
                <p className="text-sm font-semibold text-gray-900 shrink-0">{fmtPrice(item.line_total)}</p>
              </div>
            ))}
          </div>

          {/* Order meta */}
          <div className="border-t border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[11px] text-gray-500 tracking-wide">
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-gray-700 mb-0.5 uppercase tracking-[0.12em]">Ship to</p>
                <p>{order.full_name}</p>
                <p>{order.address_line1}{order.address_line2 ? `, ${order.address_line2}` : ''}</p>
                <p>{order.city}, {order.postal_code}</p>
                <p>{order.country}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CreditCard className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-gray-700 mb-0.5 uppercase tracking-[0.12em]">Payment</p>
                <p>Card ending in {order.payment_last4 || '••••'}</p>
              </div>
            </div>

            <div className="text-right sm:text-right">
              <div className="space-y-1">
                <div className="flex justify-between sm:justify-end sm:gap-8">
                  <span>Subtotal</span>
                  <span>{fmtPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between sm:justify-end sm:gap-8">
                  <span>Shipping</span>
                  <span>{parseFloat(order.shipping_cost) === 0 ? 'Free' : fmtPrice(order.shipping_cost)}</span>
                </div>
                <div className="flex justify-between sm:justify-end sm:gap-8 font-semibold text-gray-900 pt-1 border-t border-gray-200 mt-1">
                  <span>Total</span>
                  <span>{fmtPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ORDERS TAB
═══════════════════════════════════════════════════════════════════════════ */
function OrdersTab({ user }) {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const fetchOrders = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const { data, error: sbError } = await supabase
        .from('orders')
        .select(`
          *,
          items:order_items (
            id, product_id, product_name, product_image_url, color, size, unit_price, quantity, line_total
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (sbError) throw sbError;
      setOrders(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  if (loading) return (
    <div className="space-y-3">
      {[1, 2, 3].map(i => <SkeletonOrderRow key={i} />)}
    </div>
  );

  if (error) return (
    <div className="py-16 text-center">
      <p className="text-sm text-red-600">{error}</p>
      <button onClick={fetchOrders} className="mt-4 text-xs tracking-widest uppercase border-b border-black pb-0.5">
        Retry
      </button>
    </div>
  );

  if (orders.length === 0) return (
    <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
      <ShoppingBag className="w-12 h-12 text-gray-200" strokeWidth={1} />
      <div>
        <p className="font-serif text-xl tracking-wide text-gray-800 mb-2">No orders yet</p>
        <p className="text-sm text-gray-400 tracking-wide">Your order history will appear here once you make a purchase.</p>
      </div>
      <a
        href="/"
        className="mt-4 px-8 py-3 border border-black text-xs font-semibold tracking-[0.2em] uppercase hover:bg-black hover:text-white transition-colors"
      >
        Start Shopping
      </a>
    </div>
  );

  return (
    <div>
      <p className="text-xs text-gray-400 tracking-widest uppercase mb-6">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
      {orders.map(order => <OrderRow key={order.id} order={order} />)}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   WISHLIST TAB (placeholder)
═══════════════════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════════════════
   WISHLIST TAB
   Each item has "Move to Cart" and "Remove" actions.
═══════════════════════════════════════════════════════════════════════════ */
function WishlistTab() {
  const { wishlistItems, removeFromWishlist, loading } = useWishlist();
  const { addItem, setCartOpen } = useCart();
  const { showToast } = useToast();

  const handleMoveToCart = (product) => {
    addItem(product, 1);
    removeFromWishlist(product.id);
    setCartOpen(true);
    showToast('Moved to your shopping bag');
  };

  if (loading) {
    return (
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
         {[1, 2, 3].map(i => (
           <div key={i} className="animate-pulse bg-gray-50 aspect-[3/4]" />
         ))}
       </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
        <Heart className="w-12 h-12 text-gray-200" strokeWidth={1} />
        <div>
          <p className="font-serif text-xl tracking-wide text-gray-800 mb-2">Your Wishlist is Empty</p>
          <p className="text-sm text-gray-400 tracking-wide">Save your favourite pieces to your wishlist to keep track of them.</p>
        </div>
        <a
          href="/"
          className="mt-4 px-8 py-3 border border-black text-xs font-semibold tracking-[0.2em] uppercase hover:bg-black hover:text-white transition-colors"
        >
          Explore Collections
        </a>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
      {wishlistItems.map(product => (
        <div key={product.id} className="group relative flex flex-col">
          {/* Product Image */}
          <Link to={`/products/${product.id}`} className="block aspect-[3/4] overflow-hidden bg-[#F9F9F9] mb-4">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </Link>
          
          {/* Info */}
          <div className="text-center px-2 flex-grow">
            <h3 className="text-[13px] font-semibold tracking-wide uppercase text-gray-900 group-hover:text-gray-600 transition-colors truncate">
              {product.name}
            </h3>
            <p className="text-[11px] text-gray-400 italic mb-2 font-serif truncate">
              {product.category_name}
            </p>
            <p className="text-sm font-semibold text-black tracking-wider mb-4">
              ${parseFloat(product.price).toFixed(2)}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 mt-auto">
            <button
               onClick={() => handleMoveToCart(product)}
               className="w-full bg-black text-white text-[10px] font-bold uppercase tracking-[0.2em] py-3 hover:bg-gray-800 transition-colors"
            >
              Move to Bag
            </button>
            <button
               onClick={() => removeFromWishlist(product.id)}
               className="w-full border border-gray-200 text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] py-2.5 hover:border-red-200 hover:text-red-500 transition-all flex items-center justify-center gap-2 group/rem"
            >
              <X className="w-3.5 h-3.5 group-hover/rem:rotate-90 transition-transform" />
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SETTINGS TAB (placeholder)
═══════════════════════════════════════════════════════════════════════════ */
function SettingsTab() {
  return (
    <div className="max-w-xl">
      <div className="border border-gray-100 divide-y divide-gray-100">
        <div className="px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold tracking-wide text-gray-800">Password</p>
            <p className="text-xs text-gray-400 mt-0.5 tracking-wide">Change your account password</p>
          </div>
          <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-300 border border-gray-200 px-3 py-1.5 rounded-full">
            Coming Soon
          </span>
        </div>
        <div className="px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold tracking-wide text-gray-800">Notifications</p>
            <p className="text-xs text-gray-400 mt-0.5 tracking-wide">Manage email preferences</p>
          </div>
          <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-300 border border-gray-200 px-3 py-1.5 rounded-full">
            Coming Soon
          </span>
        </div>
        <div className="px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold tracking-wide text-gray-800">Address Book</p>
            <p className="text-xs text-gray-400 mt-0.5 tracking-wide">Save your delivery addresses</p>
          </div>
          <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-300 border border-gray-200 px-3 py-1.5 rounded-full">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN ACCOUNT PAGE
═══════════════════════════════════════════════════════════════════════════ */
const TABS = [
  { id: 'profile',  label: 'Profile',   icon: User        },
  { id: 'orders',   label: 'My Orders', icon: ShoppingBag },
  { id: 'wishlist', label: 'Wishlist',  icon: Heart       },
  { id: 'settings', label: 'Settings',  icon: Settings    },
];

export default function AccountPage() {
  const { user, token, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab && TABS.some(t => t.id === tab)) {
      setActiveTab(tab);
    }
  }, [location.search]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase();

  return (
    <>
      {/* ── Page header ── */}
      <section className="bg-[#f7f5f2] border-b border-gray-200 pt-28 pb-10">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
          <p className="text-[10px] font-semibold tracking-[0.25em] uppercase text-gray-400 mb-3">My Account</p>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[0.05em] font-light text-gray-900">
            Welcome back, {user?.first_name}
          </h1>
        </div>
      </section>

      {/* ── Main grid ── */}
      <section className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10 sm:py-16">
        <div className="flex flex-col lg:flex-row gap-10 xl:gap-16">

          {/* ── Sidebar ── */}
          <aside className="lg:w-56 shrink-0">
            {/* Avatar card */}
            <div className="flex items-center gap-3 mb-8 pb-8 border-b border-gray-100">
              <div className="w-11 h-11 rounded-full bg-black flex items-center justify-center text-white text-sm font-light tracking-widest shrink-0 select-none">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold tracking-wide text-gray-900 truncate">{user?.first_name} {user?.last_name}</p>
                <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>

            {/* Nav tabs */}
            <nav className="space-y-1 mb-10">
              {TABS.map(tab => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-none transition-all ${
                      active
                        ? 'bg-black text-white font-semibold'
                        : 'text-gray-600 hover:text-black hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? '' : 'text-gray-400'}`} strokeWidth={1.5} />
                    <span className="tracking-wide">{tab.label}</span>
                    {tab.id === 'orders' && active && (
                      <Clock className="w-3.5 h-3.5 ml-auto opacity-60" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Sign out */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-gray-400 hover:text-red-600 transition-colors group"
            >
              <LogOut className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              Sign Out
            </button>
          </aside>

          {/* ── Tab content ── */}
          <main className="flex-1 min-w-0">
            {/* Section title */}
            <div className="mb-8 pb-5 border-b border-gray-100">
              <h2 className="font-serif text-xl tracking-wide font-light">
                {TABS.find(t => t.id === activeTab)?.label}
              </h2>
            </div>

            {/* Content */}
            <div>
              {activeTab === 'profile'  && <ProfileTab user={user} token={token} updateProfile={updateProfile} />}
              {activeTab === 'orders'   && <OrdersTab  user={user} />}
              {activeTab === 'wishlist' && <WishlistTab />}
              {activeTab === 'settings' && <SettingsTab />}
            </div>
          </main>

        </div>
      </section>
    </>
  );
}
