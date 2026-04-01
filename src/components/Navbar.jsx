import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, User, X, ChevronRight, LogOut, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { supabase, getProductImageUrl } from '../lib/supabaseClient';

const mainCategories = [
  { 
    name: 'Gifts', 
    subCategories: [
      { name: 'Discover Gifts',    path: '/category/accessories'  },
      { name: 'Gifts for Her',     path: '/category/accessories'  },
      { name: 'Gifts for Him',     path: '/category/accessories'  },
      { name: 'Gifts for Babies',  path: '/category/accessories'  },
    ]
  },
  { 
    name: "What's New", 
    subCategories: [
      { name: 'For Women', path: '/category/pretty-bags'  },
      { name: 'For Men',   path: '/category/accessories'  },
      { name: 'For Kids',  path: '/category/accessories'  },
    ]
  },
  { 
    name: 'Women', 
    subCategories: [
      { name: 'Ready-to-Wear', path: '/category/pretty-bags'  },
      { name: 'Shoes',         path: '/category/accessories'  },
      { name: 'Accessories',   path: '/category/accessories'  },
      { name: 'Beachwear',     path: '/category/accessories'  },
    ]
  },
  { 
    name: 'Men', 
    subCategories: [
      { name: 'Ready-to-Wear',    path: '/category/accessories'  },
      { name: 'Shoes',            path: '/category/accessories'  },
      { name: 'Accessories',      path: '/category/accessories'  },
      { name: 'Suits & Tailoring',path: '/category/accessories'  },
    ]
  },
  { 
    name: 'Bags & Wallets', 
    subCategories: [
      { name: 'Women Bags',               path: '/category/pretty-bags'  },
      { name: 'Women Small Leather Goods', path: '/category/pretty-bags'  },
      { name: 'Men Bags',                 path: '/category/pretty-bags'  },
      { name: 'Men Small Leather Goods',  path: '/category/pretty-bags'  },
    ]
  },
  { 
    name: 'Jewelry & Timepieces', 
    subCategories: [
      { name: 'Earrings',                 path: '/category/accessories'  },
      { name: 'Necklaces',                path: '/category/accessories'  },
      { name: 'Bracelets',                path: '/category/accessories'  },
      { name: 'Rings',                    path: '/category/accessories'  },
      { name: 'High Jewelry Collections', path: '/category/accessories'  },
    ]
  },
  { 
    name: 'Watches', 
    subCategories: [
      { name: 'All Watches',       path: '/category/accessories'  },
      { name: 'Watch Collections', path: '/category/accessories'  },
    ]
  },
  { 
    name: 'Kids & Baby', 
    subCategories: [
      { name: 'Newborn',    path: '/category/accessories'  },
      { name: 'Baby Girls', path: '/category/accessories'  },
      { name: 'Baby Boys',  path: '/category/accessories'  },
      { name: 'Girls',      path: '/category/accessories'  },
      { name: 'Boys',       path: '/category/accessories'  },
    ]
  },
  { 
    name: 'Pretty Gal World & Fashion Shows', 
    subCategories: [
      { name: 'Fashion Shows',  path: '/category/sunglasses'   },
      { name: 'Exhibitions',    path: '/category/perfumes'     },
      { name: 'News & Events',  path: '/category/accessories'  },
      { name: 'Our History',    path: '/category/pretty-bags'  },
    ]
  },
];


export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSubMenu, setActiveSubMenu] = useState(null);
  const [authPanelOpen, setAuthPanelOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const isHomePage = location.pathname === '/';
  const { itemCount, setCartOpen } = useCart();
  const { user, login, register, logout } = useAuth();
  const { wishlistItems } = useWishlist();

  // ── Auth form state ─────────────────────────────────────────────────────
  const [formEmail, setFormEmail]         = useState('');
  const [formPassword, setFormPassword]   = useState('');
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName]   = useState('');
  const [authError, setAuthError]         = useState('');
  const [authLoading, setAuthLoading]     = useState(false);

  const resetForm = () => {
    setFormEmail('');
    setFormPassword('');
    setFormFirstName('');
    setFormLastName('');
    setAuthError('');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await login(formEmail, formPassword);
      } else {
        await register({
          firstName: formFirstName,
          lastName:  formLastName,
          email:     formEmail,
          password:  formPassword,
        });
      }
      setAuthPanelOpen(false);
      resetForm();
      // Check for a pending post-login redirect (set by CartPage)
      const redirect = sessionStorage.getItem('pg_post_login_redirect');
      if (redirect) {
        sessionStorage.removeItem('pg_post_login_redirect');
        navigate(redirect);
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    setAuthPanelOpen(false);
  };

  // Track scroll to toggle navbar style
  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 50);
    }
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Listen for custom event from CartPage to open auth drawer
  useEffect(() => {
    function handleOpenAuth() {
      setAuthMode('login');
      setAuthPanelOpen(true);
    }
    window.addEventListener('pg:open-auth', handleOpenAuth);
    return () => window.removeEventListener('pg:open-auth', handleOpenAuth);
  }, []);

  // Debounced Supabase search fetch
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, categories(name)')
          .ilike('name', `%${searchQuery}%`)
          .limit(10);

        if (error) throw error;

        setSearchResults(data.map(p => ({
          ...p,
          image: getProductImageUrl(p.image_url),
          category_name: p.categories?.name
        })));
      } catch (err) {
        console.error("Search fetch error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);


  // Prevent background scroll when any menu is open
  useEffect(() => {
    if (menuOpen || authPanelOpen || searchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      if (!menuOpen) {
          // Delay resetting sub menu slightly so it doesn't snap while drawer is closing
          setTimeout(() => setActiveSubMenu(null), 300);
      }
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [menuOpen, authPanelOpen, searchOpen]);

  // SVG for the two-line minimalist menu icon (like the screenshot)
  const MenuIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 10H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M3 14H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );

  return (
    <>


      {/* ── Main Header Navbar ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out border-b ${
          (scrolled || !isHomePage) 
            ? 'bg-white/95 backdrop-blur-sm shadow-sm border-gray-100' 
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <div className="flex items-center justify-between h-20 sm:h-24">

            {/* ── LEFT: Menu & Search Controls ── */}
            <div className="flex items-center gap-6 flex-1">
              <button
                onClick={() => setMenuOpen(true)}
                className={`transition-colors duration-500 hover:opacity-70 ${
                  (scrolled || !isHomePage) ? 'text-black' : 'text-white'
                }`}
                aria-label="Toggle menu"
              >
                <MenuIcon />
              </button>

              <button
                onClick={() => setSearchOpen(true)}
                className={`transition-colors duration-500 hover:opacity-70 ${
                  (scrolled || !isHomePage) ? 'text-black' : 'text-white'
                }`}
                aria-label="Search"
              >
                <Search className="w-5 h-5 !stroke-[1.5]" />
              </button>
            </div>

            {/* ── CENTER: Brand Name & Subtext ── */}
            <div className="flex-shrink-0 flex flex-col items-center">
              <Link to="/" className="text-center group">
                <h1
                  className={`text-2xl sm:text-3xl tracking-[0.5em] font-light transition-colors duration-500 uppercase font-serif ${
                    (scrolled || !isHomePage) ? 'text-black' : 'text-white'
                  }`}
                >
                  PRETTY GAL
                </h1>
                <p 
                  className={`text-[10px] sm:text-xs tracking-[0.2em] font-light italic transition-colors duration-500 mt-1 lowercase ${
                    (scrolled || !isHomePage) ? 'text-gray-500' : 'text-white/70'
                  }`}
                >
                  always & forever
                </p>
              </Link>
            </div>

            {/* ── RIGHT: User + Cart ── */}
            <div className="flex items-center gap-6 flex-1 justify-end">
              <button
                onClick={() => user ? navigate('/account') : setAuthPanelOpen(true)}
                className={`transition-colors duration-300 hover:opacity-70 ${
                  (scrolled || !isHomePage) ? 'text-black' : 'text-white'
                }`}
                aria-label={user ? 'My Account' : 'Account'}
              >
                {user ? (
                  // Show user initials circle when logged in
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[11px] font-bold tracking-wider border ${
                      (scrolled || !isHomePage)
                        ? 'border-black text-black'
                        : 'border-white text-white'
                    }`}
                  >
                     {user.user_metadata?.first_name?.[0]?.toUpperCase()}{user.user_metadata?.last_name?.[0]?.toUpperCase()}
                  </span>
                ) : (
                  <User className="w-5 h-5 !stroke-[1.5]" />
                )}
              </button>

              {user && (
                <Link
                  to="/account?tab=wishlist"
                  className={`relative transition-colors duration-300 hover:opacity-70 ${
                    (scrolled || !isHomePage) ? 'text-black' : 'text-white'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-5 h-5 !stroke-[1.5] ${wishlistItems.length > 0 ? 'fill-[#ff4b4b] text-[#ff4b4b]' : ''}`} />
                  {wishlistItems.length > 0 && (
                    <span className={`absolute -top-1.5 -right-2 min-w-[15px] h-4 px-1 flex items-center justify-center text-[9px] font-bold text-white rounded-full transition-all duration-300 scale-100 ${
                      (scrolled || !isHomePage) ? 'bg-[#ff4b4b]' : 'bg-white !text-[#ff4b4b] shadow-sm'
                    }`}>
                      {wishlistItems.length}
                    </span>
                  )}
                </Link>
              )}

              <button
                onClick={() => setCartOpen(true)}
                className={`relative transition-colors duration-300 hover:opacity-70 ${
                  (scrolled || !isHomePage) ? 'text-black' : 'text-white'
                }`}
                aria-label="Open cart"
              >
                <ShoppingBag className="w-5 h-5 !stroke-[1.5]" />
                {itemCount > 0 && (
                  <span className={`absolute -top-1.5 -right-2 w-4 h-4 flex items-center justify-center text-[9px] font-bold text-white rounded-full transition-all duration-300 scale-100 ${
                    (scrolled || !isHomePage) ? 'bg-black' : 'bg-white/90 !text-black shadow-sm'
                  }`}>
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* ── SEARCH OVERLAY ── */}
      <div 
        className={`fixed inset-0 z-[100] transition-opacity duration-500 ${
          searchOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        />
        
        {/* Search Panel Dropping from Top */}
        <div 
          className={`absolute top-0 left-0 w-full bg-white shadow-2xl transition-transform duration-500 ease-in-out px-6 lg:px-10 pt-16 pb-12 ${
            searchOpen ? 'translate-y-0' : '-translate-y-full'
          }`}
        >
          <div className="max-w-[800px] mx-auto relative mt-4">
            {/* Close Button */}
            <button 
              onClick={() => setSearchOpen(false)}
              className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black transition-colors"
            >
              <X className="w-6 h-6 !stroke-[1.5]" />
            </button>
            
            {/* Search Input */}
            <div className="flex items-center border-b-2 border-black pb-4 pr-12">
              <Search className="w-6 h-6 mr-4 text-black !stroke-[1.5]" />
              <input 
                type="text" 
                placeholder="What are you looking for?" 
                className="w-full text-2xl font-serif text-black placeholder-gray-400 focus:outline-none bg-transparent"
                autoFocus={searchOpen}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {/* Suggestions / Results */}
            <div className="mt-10 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
              {!searchQuery.trim() ? (
                <>
                  <h4 className="text-xs font-semibold tracking-widest uppercase text-gray-500 mb-6">Trending Searches</h4>
                  <div className="flex flex-wrap gap-3">
                    {['Summer 26', 'Tote Bags', 'Pearl Necklaces', 'Heels'].map(term => (
                      <button 
                        key={term} 
                        onClick={() => setSearchQuery(term)} 
                        className="px-5 py-2.5 rounded-full border border-gray-300 text-sm font-medium text-[#333] hover:border-black transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </>
              ) : isSearching ? (
                <div className="flex justify-center py-10">
                  <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : searchResults.length > 0 ? (
                <div>
                  <h4 className="text-xs font-semibold tracking-widest uppercase text-gray-500 mb-6">{searchResults.length} Results</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {searchResults.slice(0, 8).map(product => (
                      <div 
                        key={product.id} 
                        className="group cursor-pointer"
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                          navigate(`/product/${product.id}`);
                        }}
                      >
                        <div className="aspect-[3/4] overflow-hidden bg-[#f5f5f5] mb-3 relative">
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-multiply"
                          />
                        </div>
                        <h5 className="text-[13px] font-semibold tracking-wide text-[#222] line-clamp-1 uppercase">{product.name}</h5>
                        <p className="text-sm text-gray-500 mt-1">${parseFloat(product.price).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-gray-500">No results found for "{searchQuery}"</p>
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="mt-4 text-sm tracking-wide font-semibold text-black hover:opacity-70 transition-opacity"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── CUSTOM DIOR-STYLE MENU PANEL ── */}
      <div
        className={`fixed inset-0 z-[70] transition-opacity duration-500 ${
          menuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={() => setMenuOpen(false)}
        />
        
        {/* Drawer Panels Wrapper */}
        <div
          className={`absolute left-0 top-0 h-full flex transition-transform duration-500 ease-out z-[70] ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* ── Main Menu ── */}
          <div className="w-[440px] max-w-[90vw] shrink-0 h-full bg-white shadow-2xl flex flex-col relative z-20 border-r border-gray-100">
            {/* Header */}
            <div className="flex items-center px-6 py-6 border-b border-gray-200">
              <button
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 text-black hover:opacity-70 transition-opacity"
              >
                <X className="w-5 h-5 !stroke-[1.5]" />
                <span className="text-sm font-semibold tracking-wide">Close</span>
              </button>
            </div>
            
            {/* Scrollable Content */}
            <div className="flex-grow overflow-y-auto w-full pt-4 pb-12">
              {/* Main Categories */}
              <div className="px-6 mb-8">
                {mainCategories.map((item) => (
                  item.subCategories ? (
                    <button
                      key={item.name}
                      onClick={() => setActiveSubMenu(activeSubMenu?.name === item.name ? null : item)}
                      className="flex items-center justify-between py-3.5 group w-full text-left"
                    >
                      <span className={`text-[17px] font-medium tracking-wide group-hover:underline decoration-1 underline-offset-4 ${
                         activeSubMenu?.name === item.name ? 'text-black underline' : 'text-[#222]'
                      }`}>
                        {item.name}
                      </span>
                      <ChevronRight className={`w-4 h-4 transition-transform duration-300 !stroke-2 ${
                         activeSubMenu?.name === item.name ? 'text-black opacity-100' : 'text-gray-400 group-hover:text-black hover:!opacity-100'
                      }`} />
                    </button>
                  ) : (
                    <Link
                      key={item.name}
                      to={item.path}
                      className="flex items-center justify-between py-3.5 group"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span className="text-[17px] text-[#222] font-medium tracking-wide group-hover:underline decoration-1 underline-offset-4">
                        {item.name}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-black transition-colors !stroke-2" />
                    </Link>
                  )
                ))}
              </div>

              <hr className="border-gray-200 mx-6 mb-8" />

              {/* Secondary Links */}
              <div className="px-6 space-y-5 mb-10">
                <Link to="/contact" className="block text-sm text-[#222] hover:underline decoration-1 underline-offset-4">
                  Contact
                </Link>
                <Link to="/appointment" className="block text-sm text-[#222] hover:underline decoration-1 underline-offset-4">
                  Your Boutique Appointment
                </Link>
                <Link to="/store-locator" className="block text-sm text-[#222] hover:underline decoration-1 underline-offset-4">
                  Find your closest boutique
                </Link>
              </div>

              {/* Accessibility Toggle */}
              <div className="px-6 flex items-center justify-between mb-8">
                <span className="text-sm font-semibold text-[#222]">Accessibility</span>
                <button 
                  className="w-12 h-6 bg-[#333] rounded-full relative flex items-center px-1 shrink-0"
                  aria-label="Toggle accessibility"
                >
                  <div className="w-4 h-4 bg-white rounded-full absolute right-1"></div>
                </button>
              </div>
            </div>
          </div>

          {/* ── Sub Menu Panel (Side by Side) ── */}
          <div className={`w-[440px] max-w-[90vw] shrink-0 h-full bg-[#fcfcfc] shadow-2xl flex flex-col relative z-10 transition-transform duration-500 ease-out border-r border-[#eee] ${
            activeSubMenu ? 'translate-x-0' : '-translate-x-full'
          }`}>
            <div className="flex-grow overflow-y-auto w-full pt-20 pb-12">
              {activeSubMenu && (
                <div className="px-10">
                  <div className="space-y-4">
                    {activeSubMenu.subCategories.map(sub => (
                      <Link
                        key={sub.name}
                        to={sub.path}
                        className="flex items-center justify-between py-3.5 group"
                        onClick={() => {
                          setMenuOpen(false);
                          setTimeout(() => setActiveSubMenu(null), 300);
                        }}
                      >
                        <span className="text-[17px] text-[#222] font-medium tracking-wide group-hover:underline decoration-1 underline-offset-4">
                          {sub.name}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all !stroke-2" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── AUTH PANEL (LOGIN / SIGNUP) ── */}
      <div
        className={`fixed inset-0 z-[70] transition-opacity duration-500 ${
          authPanelOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={() => setAuthPanelOpen(false)}
        />
        
        {/* Drawer Panel (Slides from Right) */}
        <div
          className={`absolute right-0 top-0 h-full w-[440px] max-w-[90vw] bg-white shadow-2xl transition-transform duration-500 ease-out flex flex-col ${
            authPanelOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-8 border-b border-gray-100">
            <h2 className="text-xl font-serif tracking-widest uppercase">
               {user ? `Welcome, ${user.user_metadata?.first_name}` : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </h2>
            <button
              onClick={() => setAuthPanelOpen(false)}
              className="p-2 -mr-2 text-black hover:opacity-70 transition-opacity"
            >
              <X className="w-5 h-5 !stroke-[1.5]" />
            </button>
          </div>
          
          {/* Scrollable Content */}
          <div className="flex-grow overflow-y-auto w-full px-8 py-10">

            {user ? (
              /* ── LOGGED-IN VIEW ── */
              <div className="space-y-8">
                {/* Avatar + name */}
                <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
                  <div className="w-14 h-14 rounded-full bg-black flex items-center justify-center text-white text-lg font-semibold tracking-widest shrink-0">
                    {user.user_metadata?.first_name?.[0]?.toUpperCase()}{user.user_metadata?.last_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-[#222] tracking-wide">{user.user_metadata?.first_name} {user.user_metadata?.last_name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                  </div>
                </div>

                {/* Quick links */}
                <div className="space-y-5">
                  <Link
                    to="/account"
                    onClick={() => setAuthPanelOpen(false)}
                    className="flex items-center justify-between group py-1"
                  >
                    <span className="text-sm font-medium tracking-wide text-[#222] group-hover:underline underline-offset-4 decoration-1">My Account</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-black transition-colors !stroke-2" />
                  </Link>
                  <Link
                    to="/account"
                    onClick={() => setAuthPanelOpen(false)}
                    className="flex items-center justify-between group py-1"
                  >
                    <span className="text-sm font-medium tracking-wide text-[#222] group-hover:underline underline-offset-4 decoration-1">My Orders</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-black transition-colors !stroke-2" />
                  </Link>
                  <Link
                    to="/account"
                    onClick={() => setAuthPanelOpen(false)}
                    className="flex items-center justify-between group py-1"
                  >
                    <span className="text-sm font-medium tracking-wide text-[#222] group-hover:underline underline-offset-4 decoration-1">Wishlist</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-black transition-colors !stroke-2" />
                  </Link>
                </div>

                {/* Sign out */}
                <div className="pt-4">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 text-sm font-semibold uppercase tracking-widest text-gray-500 hover:text-black transition-colors group"
                  >
                    <LogOut className="w-4 h-4 !stroke-[1.5] group-hover:translate-x-0.5 transition-transform" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              /* ── AUTH FORM ── */
              <>
                <form className="space-y-6" onSubmit={handleAuthSubmit}>
                  {authMode === 'signup' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold tracking-wider text-gray-900 uppercase mb-2">First Name</label>
                        <input
                          type="text"
                          required
                          value={formFirstName}
                          onChange={e => setFormFirstName(e.target.value)}
                          className="w-full border-b border-gray-300 py-2.5 focus:outline-none focus:border-black transition-colors bg-transparent placeholder-gray-400"
                          placeholder="Jane"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold tracking-wider text-gray-900 uppercase mb-2">Last Name</label>
                        <input
                          type="text"
                          required
                          value={formLastName}
                          onChange={e => setFormLastName(e.target.value)}
                          className="w-full border-b border-gray-300 py-2.5 focus:outline-none focus:border-black transition-colors bg-transparent placeholder-gray-400"
                          placeholder="Doe"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold tracking-wider text-gray-900 uppercase mb-2">Email Address</label>
                    <input
                      type="email"
                      required
                      value={formEmail}
                      onChange={e => setFormEmail(e.target.value)}
                      className="w-full border-b border-gray-300 py-2.5 focus:outline-none focus:border-black transition-colors bg-transparent placeholder-gray-400"
                      placeholder="jane@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-wider text-gray-900 uppercase mb-2">Password</label>
                    <input
                      type="password"
                      required
                      value={formPassword}
                      onChange={e => setFormPassword(e.target.value)}
                      className="w-full border-b border-gray-300 py-2.5 focus:outline-none focus:border-black transition-colors bg-transparent placeholder-gray-400"
                      placeholder="••••••••"
                    />
                  </div>

                  {/* Error message */}
                  {authError && (
                    <p className="text-xs text-red-600 tracking-wide">{authError}</p>
                  )}

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full bg-black text-white uppercase tracking-widest text-sm py-4 hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                    >
                      {authLoading ? (
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : null}
                      {authMode === 'login' ? 'Sign In' : 'Create Account'}
                    </button>
                  </div>
                </form>

                <div className="mt-10 text-center">
                  <p className="text-sm text-gray-600 mb-4">
                    {authMode === 'login' ? "Don't have an account?" : 'Already have an account?'}
                  </p>
                  <button
                    onClick={() => {
                      setAuthMode(authMode === 'login' ? 'signup' : 'login');
                      setAuthError('');
                    }}
                    className="text-sm uppercase tracking-widest font-semibold pb-1 border-b border-black hover:text-gray-600 hover:border-gray-600 transition-colors"
                  >
                    {authMode === 'login' ? 'Create an Account' : 'Sign In'}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
