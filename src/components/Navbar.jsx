import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, User, X, ChevronRight, LogOut, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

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

  // Debounced Django API search fetch
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await fetch(`${API}/products/?search=${encodeURIComponent(searchQuery)}`);
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        // Django DRF paginated response returns .results
        setSearchResults((data.results || []).slice(0, 10));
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
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ease-in-out border-b ${
          (scrolled || !isHomePage) 
            ? 'pg-glass shadow-sm border-white/40' 
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between py-3 sm:py-0 sm:h-24 gap-y-3 sm:gap-y-0">

            {/* ── LEFT: Menu & Search Controls ── */}
            <div className="flex items-center gap-5 sm:gap-6 flex-1 order-2 sm:order-1">
              <button
                onClick={() => setMenuOpen(true)}
                className={`transition-colors duration-700 hover:text-pg-gold ${
                  (scrolled || !isHomePage) ? 'text-pg-onyx' : 'text-pg-onyx sm:text-white'
                }`}
                aria-label="Toggle menu"
              >
                <MenuIcon />
              </button>

              <button
                onClick={() => setSearchOpen(true)}
                className={`transition-colors duration-700 hover:text-pg-gold ${
                  (scrolled || !isHomePage) ? 'text-pg-onyx' : 'text-pg-onyx sm:text-white'
                }`}
                aria-label="Search"
              >
                <Search className="w-5 h-5 !stroke-[1.5]" />
              </button>
            </div>

            {/* ── CENTER: Brand Name & Subtext ── */}
            <div className="flex-shrink-0 flex flex-col items-center w-full sm:w-auto order-1 sm:order-2">
              <Link to="/" className="text-center group">
                <h1
                  className={`text-2xl sm:text-3xl tracking-[0.6em] font-light transition-colors duration-700 uppercase font-serif ${
                    (scrolled || !isHomePage) ? 'text-pg-onyx' : 'text-pg-onyx sm:text-white'
                  }`}
                >
                  PRETTY GAL
                </h1>
                <p 
                  className={`text-[10px] sm:text-xs tracking-[0.2em] font-light italic transition-colors duration-500 mt-1 lowercase ${
                    (scrolled || !isHomePage) ? 'text-gray-500' : 'text-gray-500 sm:text-white/70'
                  }`}
                >
                  always & forever
                </p>
              </Link>
            </div>

            {/* ── RIGHT: User + Cart ── */}
            <div className="flex items-center gap-5 sm:gap-6 flex-1 justify-end order-3">
              <button
                onClick={() => user ? navigate('/account') : setAuthPanelOpen(true)}
                className={`transition-colors duration-500 hover:text-pg-gold ${
                  (scrolled || !isHomePage) ? 'text-pg-onyx' : 'text-pg-onyx sm:text-white'
                }`}
                aria-label={user ? 'My Account' : 'Account'}
              >
                {user ? (
                  // Show user initials circle when logged in
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[10px] font-bold tracking-widest border transition-colors ${
                      (scrolled || !isHomePage)
                        ? 'border-pg-onyx text-pg-onyx group-hover:border-pg-gold group-hover:text-pg-gold'
                        : 'border-pg-onyx text-pg-onyx sm:border-white sm:text-white'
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
                  className={`relative transition-colors duration-500 hover:text-pg-gold ${
                    (scrolled || !isHomePage) ? 'text-pg-onyx' : 'text-pg-onyx sm:text-white'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-5 h-5 !stroke-[1.5] ${wishlistItems.length > 0 ? 'fill-pg-gold text-pg-gold' : ''}`} />
                  {wishlistItems.length > 0 && (
                    <span className={`absolute -top-1.5 -right-2 min-w-[15px] h-4 px-1 flex items-center justify-center text-[8px] font-bold text-white rounded-full transition-all duration-500 scale-100 ${
                      (scrolled || !isHomePage) ? 'bg-pg-gold' : 'bg-pg-gold sm:bg-white sm:!text-pg-gold shadow-sm'
                    }`}>
                      {wishlistItems.length}
                    </span>
                  )}
                </Link>
              )}

              <button
                onClick={() => setCartOpen(true)}
                className={`relative transition-colors duration-500 hover:text-pg-gold ${
                  (scrolled || !isHomePage) ? 'text-pg-onyx' : 'text-pg-onyx sm:text-white'
                }`}
                aria-label="Open cart"
              >
                <ShoppingBag className="w-5 h-5 !stroke-[1.5]" />
                {itemCount > 0 && (
                  <span className={`absolute -top-1.5 -right-2 w-4 h-4 flex items-center justify-center text-[8px] font-bold text-white rounded-full transition-all duration-500 scale-100 ${
                    (scrolled || !isHomePage) ? 'bg-pg-onyx' : 'bg-pg-onyx sm:bg-white/90 sm:!text-pg-onyx shadow-sm'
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
          className={`absolute top-0 left-0 w-full bg-pg-pearl shadow-2xl transition-transform duration-700 ease-in-out px-6 lg:px-10 pt-16 pb-12 ${
            searchOpen ? 'translate-y-0' : '-translate-y-full'
          }`}
        >
          <div className="max-w-[800px] mx-auto relative mt-4">
            {/* Close Button */}
            <button 
              onClick={() => setSearchOpen(false)}
              className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-pg-onyx transition-colors"
            >
              <X className="w-6 h-6 !stroke-[1.5]" />
            </button>
            
            {/* Search Input */}
            <div className="flex items-center border-b-[1.5px] border-pg-onyx pb-4 pr-12">
              <Search className="w-6 h-6 mr-4 text-pg-onyx !stroke-[1.5]" />
              <input 
                type="text" 
                placeholder="What are you looking for?" 
                className="w-full text-2xl font-serif text-pg-onyx placeholder-gray-300 focus:outline-none bg-transparent uppercase tracking-tight"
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
                        className="px-6 py-2.5 rounded-full border border-gray-200 text-[11px] font-bold tracking-widest uppercase text-pg-onyx hover:border-pg-gold hover:text-pg-gold transition-all duration-300"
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
          className={`absolute left-0 top-0 h-full flex transition-transform duration-700 ease-out z-[70] ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* ── Main Menu ── */}
          <div className="w-[480px] max-w-[90vw] shrink-0 h-full bg-pg-pearl shadow-2xl flex flex-col relative z-20 border-r border-white/40">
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
                      className="flex items-center justify-between py-4 group w-full text-left"
                    >
                      <span className={`text-[19px] font-serif tracking-[0.05em] transition-all duration-300 group-hover:text-pg-gold ${
                         activeSubMenu?.name === item.name ? 'text-pg-gold' : 'text-pg-onyx'
                      }`}>
                        {item.name}
                      </span>
                      <ChevronRight className={`w-4 h-4 transition-all duration-300 !stroke-2 ${
                         activeSubMenu?.name === item.name ? 'text-pg-gold rotate-90' : 'text-gray-300 group-hover:text-pg-gold'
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


            </div>
          </div>

          {/* ── Sub Menu Panel (Side by Side Desktop / Overlay Mobile) ── */}
          <div className={`w-[480px] max-w-[90vw] shrink-0 h-full bg-[#f9f9f9] shadow-2xl md:shadow-inner flex flex-col absolute md:relative left-0 top-0 z-30 md:z-10 transition-transform duration-700 ease-out border-r border-white/20 ${
            activeSubMenu ? 'translate-x-0' : '-translate-x-full md:-translate-x-full'
          }`}>
            <div className="flex-grow overflow-y-auto w-full pt-8 md:pt-20 pb-12">
              {activeSubMenu && (
                <div className="px-6 md:px-10">
                  {/* Mobile Back Button */}
                  <button 
                    onClick={() => setActiveSubMenu(null)}
                    className="md:hidden flex items-center gap-2 mb-8 text-black hover:opacity-70 transition-opacity"
                  >
                    <ChevronRight className="w-5 h-5 rotate-180 !stroke-[1.5]" />
                    <span className="text-sm font-semibold tracking-wide">Back</span>
                  </button>
                  <h3 className="md:hidden text-2xl font-serif tracking-widest uppercase mb-6 text-pg-onyx">{activeSubMenu.name}</h3>
                  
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
          className={`absolute right-0 top-0 h-full w-[480px] max-w-[90vw] bg-pg-pearl shadow-2xl transition-transform duration-700 ease-out flex flex-col ${
            authPanelOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-10 py-10 border-b border-white/40">
            <h2 className="text-2xl font-serif tracking-[0.1em] uppercase text-pg-onyx">
               {user ? `Welcome, ${user.user_metadata?.first_name}` : authMode === 'login' ? 'Sign In' : 'Join Pretty Gal'}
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
                <div className="flex items-center gap-6 pb-8 border-b border-white/40">
                  <div className="w-16 h-16 rounded-full bg-pg-onyx flex items-center justify-center text-white text-xl font-bold tracking-widest shrink-0 shadow-lg">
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
                <div className="pt-8 border-t border-white/40 mt-8">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400 hover:text-pg-onyx transition-all duration-300 group"
                  >
                    <LogOut className="w-4 h-4 !stroke-[2] group-hover:translate-x-1 transition-transform" />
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

                  <div className="pt-8">
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full bg-pg-onyx text-white uppercase tracking-[0.3em] text-[11px] font-bold py-5 hover:bg-pg-gold transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-xl"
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
