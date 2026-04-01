import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, getProductImageUrl } from '../lib/supabaseClient';
import {
  ChevronRight, ShoppingBag, Check, Plus, Minus,
  ChevronDown, Truck, RefreshCw, Ruler, Heart
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { SkeletonProductDetail } from '../components/Skeletons';
import ProductCard from '../components/ProductCard';

// ─── Colour look-up: colour text → CSS background ────────────────────────────
const COLOR_MAP = {
  black:  '#111111',
  white:  '#F8F8F8',
  beige:  '#C8AD96',
  brown:  '#7B5C46',
  tan:    '#C19A6B',
  camel:  '#C19A6B',
  pink:   '#E8A0A0',
  blush:  '#F4C6C3',
  red:    '#B94040',
  burgundy: '#6E2435',
  navy:   '#1B2A5E',
  blue:   '#405A8A',
  green:  '#3A6347',
  olive:  '#707048',
  grey:   '#A0A0A0',
  gray:   '#A0A0A0',
  silver: '#C0C0C0',
  gold:   '#C9A84C',
  cream:  '#F5F0E8',
  ivory:  '#FFFFF0',
  nude:   '#D9B99B',
  taupe:  '#B09A8A',
};

function colorSwatch(colorStr) {
  if (!colorStr) return '#cccccc';
  const key = colorStr.toLowerCase().split(/[\s/,]+/)[0];
  return COLOR_MAP[key] || '#cccccc';
}

// ─── Mock extra gallery angles ─────────────────────────────────────────────
// We show the real image + 3 visually distinct "angle" overlays to simulate extras.
function buildGallery(mainImage) {
  if (!mainImage) return [];
  // Return the same URL; the gallery UI adds overlays for visual diversity
  return [mainImage, mainImage, mainImage, mainImage];
}

// ─── Parse size string → array ────────────────────────────────────────────
function parseSizes(sizeStr) {
  if (!sizeStr) return [];
  return sizeStr.split(/[,/|]+/).map(s => s.trim()).filter(Boolean);
}

// ─── Parse color string → array ───────────────────────────────────────────
function parseColors(colorStr) {
  if (!colorStr) return [];
  return colorStr.split(/[,/|]+/).map(s => s.trim()).filter(Boolean);
}

// ─── Accordion Item ───────────────────────────────────────────────────────
function Accordion({ icon: Icon, title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-gray-100">
      <button
        className="w-full flex items-center justify-between py-5 text-left group"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-3">
          {Icon && <Icon className="w-4 h-4 text-gray-400" strokeWidth={1.5} />}
          <span className="text-[11px] uppercase tracking-[0.22em] font-bold text-gray-800 group-hover:text-black transition-colors">
            {title}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.5}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-400 ease-in-out ${open ? 'max-h-96 opacity-100 pb-6' : 'max-h-0 opacity-0'}`}
      >
        <div className="text-[13px] text-gray-500 leading-relaxed space-y-2 pr-4">
          {children}
        </div>
      </div>
    </div>
  );
}

// ─── Gallery angle overlays for visual variety ─────────────────────────────
const ANGLE_LABELS = ['Front', 'Side', 'Interior', 'Detail'];
const ANGLE_FILTERS = [
  '',
  'brightness(0.88) saturate(0.85)',
  'brightness(1.05) contrast(0.92) saturate(1.1)',
  'brightness(0.92) contrast(1.08)',
];

// ─── Main Component ───────────────────────────────────────────────────────
export default function ProductDetail() {
  const { productId } = useParams();
  const [product, setProduct]           = useState(null);
  const [loading, setLoading]           = useState(true);
  const [related, setRelated]           = useState([]);
  const [activeImg, setActiveImg]       = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize]   = useState(null);
  const [quantity, setQuantity]         = useState(1);
  const [added, setAdded]               = useState(false);
  const [sizeError, setSizeError]       = useState(false);
  const [btnShake, setBtnShake]         = useState(false);
  const { addItem, setCartOpen }        = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast }                   = useToast();

  // ── Fetch product and related items ─────────────────────────────────────
  useEffect(() => {
    const loadProductData = async () => {
      setLoading(true);
      setActiveImg(0);
      setSelectedColor(null);
      setSelectedSize(null);
      setQuantity(1);
      setAdded(false);
      setSizeError(false);

      // Fetch main product
      const { data: p, error: pError } = await supabase
        .from('products')
        .select('*, categories!inner(name, slug)')
        .eq('id', productId)
        .single();

      if (pError || !p) {
        console.error('Supabase Product Fetch Error:', pError);
        setProduct(null);
        setLoading(false);
        return;
      }

      const formattedProduct = {
        ...p,
        image: getProductImageUrl(p.image_url),
        category_name: p.categories.name,
        category_slug: p.categories.slug
      };

      setProduct(formattedProduct);
      
      const colors = parseColors(p.color);
      const sizes  = parseSizes(p.size);
      if (colors.length === 1) setSelectedColor(colors[0]);
      if (sizes.length <= 1) setSelectedSize(sizes[0] ?? null);

      // Fetch related products (same category, exclude self)
      const { data: rel, error: rError } = await supabase
        .from('products')
        .select('*, categories!inner(name, slug)')
        .eq('categories.slug', p.categories.slug)
        .neq('id', productId)
        .limit(4);

      if (!rError && rel) {
        setRelated(rel.map(r => ({
          ...r,
          image: getProductImageUrl(r.image_url),
          category_name: r.categories.name
        })));
      }

      setLoading(false);
    };

    loadProductData();
  }, [productId]);


  // ── Add to Cart handler ────────────────────────────────────────────────
  const handleAddToCart = useCallback(() => {
    if (!product) return;
    const sizes = parseSizes(product.size);

    // Guard: size required but not yet chosen
    if (sizes.length > 1 && !selectedSize) {
      setSizeError(true);
      // Shake the button for an unmissable signal
      setBtnShake(true);
      setTimeout(() => setBtnShake(false), 600);
      // Keep error message visible until the user picks a size
      return;
    }

    // Clear any lingering error
    setSizeError(false);

    addItem(
      { ...product, selectedColor, selectedSize },
      quantity
    );
    setAdded(true);
    showToast('Added to your shopping bag ✓');
    setTimeout(() => {
      setAdded(false);
      setCartOpen(true);
    }, 750);
  }, [product, selectedColor, selectedSize, quantity, addItem, setCartOpen, showToast]);

  // ─────────────────────────────────────────────────────────────────────
  // Loading / Not Found States
  // ─────────────────────────────────────────────────────────────────────
  if (loading) {
    return <SkeletonProductDetail />;
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4">
        <p className="font-serif text-2xl text-gray-300 tracking-widest uppercase italic">Product not found</p>
        <Link to="/" className="text-[10px] uppercase tracking-[0.25em] font-bold border-b border-black pb-0.5 hover:opacity-60 transition-opacity">
          Return Home
        </Link>
      </div>
    );
  }

  const gallery    = buildGallery(product.image);
  const colors     = parseColors(product.color);
  const sizes      = parseSizes(product.size);
  const price      = parseFloat(product.price || 0);
  const isWishlisted = isInWishlist(product.id);

  return (
    <div className="bg-white min-h-screen pb-32">

      {/* ─── Breadcrumb ────────────────────────────────────────────────── */}
      <div className="max-w-[1440px] mx-auto px-6 pt-32 pb-6">
        <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-gray-400 font-medium">
          <Link to="/" className="hover:text-black transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          {product.category_slug && (
            <>
              <Link
                to={`/category/${product.category_slug}`}
                className="hover:text-black transition-colors capitalize"
              >
                {(product.category_name || product.category_slug).replace(/-/g, ' ')}
              </Link>
              <ChevronRight className="w-3 h-3" />
            </>
          )}
          <span className="text-gray-700 truncate max-w-[200px]">{product.name}</span>
        </nav>
      </div>

      {/* ─── Main 2-Column Layout ──────────────────────────────────────── */}
      <div className="max-w-[1440px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">

          {/* ── LEFT — Gallery ─────────────────────────────────────────── */}
          <div className="flex gap-4">
            {/* Thumbnail Strip */}
            {gallery.length > 1 && (
              <div className="hidden sm:flex flex-col gap-3 w-[72px] shrink-0">
                {gallery.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImg(idx)}
                    className={`relative aspect-square overflow-hidden rounded-sm transition-all duration-200 ${
                      activeImg === idx
                        ? 'ring-[1.5px] ring-black ring-offset-2'
                        : 'ring-1 ring-gray-200 hover:ring-gray-400'
                    }`}
                    aria-label={`View ${ANGLE_LABELS[idx]} angle`}
                  >
                    <img
                      src={product.image}
                      alt={`${product.name} — ${ANGLE_LABELS[idx]}`}
                      className="w-full h-full object-cover"
                      style={{ filter: ANGLE_FILTERS[idx] }}
                    />
                    {/* angle label */}
                    <div className="absolute inset-x-0 bottom-0 bg-black/40 text-white text-[7px] uppercase tracking-wider text-center py-0.5">
                      {ANGLE_LABELS[idx]}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Main Image */}
            <div className="relative flex-1 aspect-[3/4] bg-[#F5F3F0] overflow-hidden rounded-sm group">
              {product.image ? (
                <img
                  src={product.image}
                  alt={`${product.name} — ${ANGLE_LABELS[activeImg]}`}
                  className="w-full h-full object-cover object-center transition-all duration-700 group-hover:scale-[1.03]"
                  style={{ filter: ANGLE_FILTERS[activeImg] }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag className="w-16 h-16 text-gray-200" strokeWidth={0.8} />
                </div>
              )}

              {/* Mobile dot indicators */}
              {gallery.length > 1 && (
                <div className="sm:hidden absolute bottom-4 inset-x-0 flex justify-center gap-2">
                  {gallery.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${activeImg === i ? 'bg-black scale-125' : 'bg-black/30'}`}
                    />
                  ))}
                </div>
              )}

              {/* View angle badge */}
              <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm text-[9px] uppercase tracking-[0.2em] font-bold text-gray-600 px-2.5 py-1 rounded-full">
                {ANGLE_LABELS[activeImg]}
              </div>
            </div>
          </div>

          {/* ── RIGHT — Product Info ────────────────────────────────────── */}
          <div className="flex flex-col pt-0 lg:pt-4 xl:pt-8">

            {/* Category tag */}
            {product.category_name && (
              <p className="text-[9px] uppercase tracking-[0.35em] text-gray-400 font-bold mb-3">
                {product.category_name}
              </p>
            )}

            {/* Product Name */}
            <h1 className="font-serif text-3xl sm:text-4xl xl:text-5xl font-light text-gray-900 leading-tight mb-4 tracking-tight">
              {product.name}
            </h1>

            {/* Price */}
            <p className="text-2xl font-semibold text-black tracking-wider mb-6">
              ${price.toFixed(2)}
            </p>

            {/* Thin separator */}
            <div className="w-12 h-px bg-gray-200 mb-8" />

            {/* Description */}
            {product.description && (
              <p className="text-[13px] text-gray-500 leading-7 mb-8 font-light max-w-md">
                {product.description}
              </p>
            )}

            {/* ── Color Selector ──────────────────────────────────────── */}
            {colors.length > 0 && (
              <div className="mb-7">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gray-700">Color</span>
                  {selectedColor && (
                    <span className="text-[10px] text-gray-400 tracking-wide capitalize">{selectedColor}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-3">
                  {colors.map(c => {
                    const bg = colorSwatch(c);
                    const isLight = ['white', 'ivory', 'cream', 'beige', 'nude'].includes(c.toLowerCase());
                    const isSelected = selectedColor === c;
                    return (
                      <button
                        key={c}
                        title={c}
                        onClick={() => setSelectedColor(c)}
                        className={`relative w-8 h-8 rounded-full transition-all duration-200 focus:outline-none ${
                          isSelected
                            ? 'ring-2 ring-offset-2 ring-black scale-110'
                            : 'ring-1 ring-gray-200 hover:ring-gray-400 hover:scale-105'
                        } ${isLight ? 'border border-gray-200' : ''}`}
                        style={{ backgroundColor: bg }}
                        aria-label={`Select colour ${c}`}
                        aria-pressed={isSelected}
                      >
                        {isSelected && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <Check
                              className="w-3.5 h-3.5"
                              style={{ color: isLight ? '#555' : 'white' }}
                              strokeWidth={2.5}
                            />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── Size Selector ───────────────────────────────────────── */}
            {sizes.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] uppercase tracking-[0.25em] font-bold transition-colors ${sizeError ? 'text-red-500' : 'text-gray-700'}`}>
                      Size
                    </span>
                    {selectedSize && !sizeError && (
                      <span className="text-[10px] text-gray-400 tracking-wide">{selectedSize}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map(s => {
                    const isSelected = selectedSize === s;
                    return (
                      <button
                        key={s}
                        onClick={() => { setSelectedSize(s); setSizeError(false); }}
                        className={`px-4 py-2 text-[10px] uppercase tracking-[0.15em] font-semibold border transition-all duration-200 focus:outline-none ${
                          isSelected
                            ? 'border-black bg-black text-white'
                            : sizeError
                              ? 'border-red-300 text-red-400 hover:border-red-500'
                              : 'border-gray-200 text-gray-500 hover:border-gray-900 hover:text-black'
                        }`}
                        aria-pressed={isSelected}
                        aria-label={`Select size ${s}`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
                {/* Persistent error message — visible until a size is chosen */}
                {sizeError && (
                  <p className="mt-2.5 text-[11px] text-red-500 font-semibold tracking-wide flex items-center gap-1.5">
                    <span>↑</span> Please select a size before adding to your bag
                  </p>
                )}
              </div>
            )}

            {/* ── Quantity Selector ────────────────────────────────────── */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[10px] uppercase tracking-[0.25em] text-gray-500 font-bold w-16">Qty</span>
              <div className="flex items-center border border-gray-200">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-50 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3 h-3" strokeWidth={2} />
                </button>
                <span className="w-9 h-9 flex items-center justify-center text-sm font-semibold text-gray-900 border-x border-gray-200">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-50 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3 h-3" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* ── Add to Cart & Wishlist ────────────────────────────────── */}
            <div className="flex gap-3">
              <button
                id="add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={added}
                className={`flex-1 flex items-center justify-center gap-3 py-4 text-[11px] font-bold uppercase tracking-[0.3em] transition-all duration-300 focus:outline-none ${
                  added
                    ? 'bg-[#1a3a26] text-white cursor-default'
                    : sizeError
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-black text-white hover:bg-gray-900 active:scale-[0.99]'
                } ${btnShake ? 'pg-shake' : ''}`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={2.5} />
                    Added to Bag
                  </>
                ) : sizeError ? (
                  <>
                    <span className="text-base leading-none">!</span>
                    Select a Size First
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                    Add to Shopping Bag
                  </>
                )}
              </button>

              {/* Wishlist Button */}
              <button
                onClick={() => toggleWishlist(product)}
                className={`w-14 h-14 flex items-center justify-center border transition-all duration-300 group/wish ${
                  isWishlisted 
                    ? 'border-[#ff4b4b] bg-red-50/30' 
                    : 'border-gray-200 hover:border-black'
                }`}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart 
                  className={`w-5 h-5 transition-transform duration-300 group-active/wish:scale-125 ${
                    isWishlisted 
                      ? 'fill-[#ff4b4b] text-[#ff4b4b] pg-heart-active' 
                      : 'text-gray-400 group-hover/wish:text-black'
                  }`} 
                  strokeWidth={isWishlisted ? 0 : 1.5}
                />
              </button>
            </div>

            {/* Trust badge */}
            <p className="mt-3 text-[10px] text-gray-400 tracking-wide text-center font-light">
              Complimentary delivery · Free 30-day returns · Authenticity guaranteed
            </p>

            {/* ── Accordion Sections ───────────────────────────────────── */}
            <div className="mt-10 border-b border-gray-100">
              <Accordion icon={ShoppingBag} title="Product Details" defaultOpen={true}>
                <ul className="space-y-2 list-none">
                  {product.color && (
                    <li className="flex gap-2">
                      <span className="text-gray-400 w-20 shrink-0">Colour</span>
                      <span className="text-gray-700 font-medium capitalize">{product.color}</span>
                    </li>
                  )}
                  {product.size && (
                    <li className="flex gap-2">
                      <span className="text-gray-400 w-20 shrink-0">Size</span>
                      <span className="text-gray-700 font-medium">{product.size}</span>
                    </li>
                  )}
                  <li className="flex gap-2">
                    <span className="text-gray-400 w-20 shrink-0">Collection</span>
                    <span className="text-gray-700 font-medium capitalize">{product.category_name || '—'}</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-gray-400 w-20 shrink-0">Material</span>
                    <span className="text-gray-700 font-medium">Premium Calfskin Leather</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-gray-400 w-20 shrink-0">Lining</span>
                    <span className="text-gray-700 font-medium">Satin fabric</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-gray-400 w-20 shrink-0">Hardware</span>
                    <span className="text-gray-700 font-medium">Palladium-finish metal</span>
                  </li>
                </ul>
              </Accordion>

              <Accordion icon={Truck} title="Shipping & Returns">
                <p>
                  Enjoy complimentary standard delivery on all orders. Express and next-day options are available at checkout.
                </p>
                <p>
                  Returns are accepted within 30 days of delivery. Items must be in their original, unworn condition with all tags attached.
                </p>
                <p className="text-[11px] uppercase tracking-widest text-gray-400 font-semibold mt-3">Duties & Taxes</p>
                <p>
                  International orders may be subject to import duties and taxes. These charges are the responsibility of the recipient.
                </p>
              </Accordion>

              <Accordion icon={Ruler} title="Size Guide">
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left py-2 pr-4 font-bold uppercase tracking-wider text-gray-500">Label</th>
                        <th className="text-left py-2 pr-4 font-bold uppercase tracking-wider text-gray-500">Width</th>
                        <th className="text-left py-2 pr-4 font-bold uppercase tracking-wider text-gray-500">Height</th>
                        <th className="text-left py-2 font-bold uppercase tracking-wider text-gray-500">Depth</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-500">
                      <tr className="border-b border-gray-50"><td className="py-2 pr-4 font-medium text-gray-700">Mini</td><td className="pr-4">18 cm</td><td className="pr-4">12 cm</td><td>7 cm</td></tr>
                      <tr className="border-b border-gray-50"><td className="py-2 pr-4 font-medium text-gray-700">Small</td><td className="pr-4">24 cm</td><td className="pr-4">16 cm</td><td>8 cm</td></tr>
                      <tr className="border-b border-gray-50"><td className="py-2 pr-4 font-medium text-gray-700">Medium</td><td className="pr-4">30 cm</td><td className="pr-4">20 cm</td><td>10 cm</td></tr>
                      <tr><td className="py-2 pr-4 font-medium text-gray-700">Large</td><td className="pr-4">36 cm</td><td className="pr-4">26 cm</td><td>12 cm</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-gray-400">All measurements are approximate. For assistance, please contact our client advisors.</p>
              </Accordion>
            </div>

          </div> {/* end right column */}
        </div>
      </div>

      {/* ─── Related Products ─────────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 mt-28">
          {/* Section header */}
          <div className="flex flex-col items-center mb-14">
            <p className="text-[9px] uppercase tracking-[0.5em] text-gray-400 font-bold mb-3">You May Also Like</p>
            <h2 className="font-serif text-3xl font-light text-gray-900 tracking-tight">Complete the Look</h2>
            <div className="w-10 h-px bg-gray-200 mt-4" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-14">
            {related.map(rel => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>

          {/* View full collection link */}
          {product.category_slug && (
            <div className="mt-16 text-center">
              <Link
                to={`/category/${product.category_slug}`}
                className="inline-flex flex-col items-center gap-4 group"
              >
                <span className="text-[10px] uppercase tracking-[0.35em] font-bold text-black group-hover:tracking-[0.45em] transition-all duration-500">
                  View Full Collection
                </span>
                <div className="w-px h-10 bg-gray-200 group-hover:bg-black transition-colors duration-500" />
              </Link>
            </div>
          )}
        </section>
      )}

    </div>
  );
}
