import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, getProductImageUrl } from '../lib/supabaseClient';
import ProductCard from '../components/ProductCard';
import { SkeletonGrid } from '../components/Skeletons';
import { ChevronRight, Filter, ChevronDown } from 'lucide-react';
import imgBagsBanner from '../assets/banners/pretty_bags_landscape.png';
import imgSunglassesBanner from '../assets/banners/sunglasses_landscape.png';
import imgAccessoriesBanner from '../assets/banners/accessories_landscape.png';
import imgPerfumesBanner from '../assets/banners/perfumes_landscape.png';

export default function CategoryView() {
  const { categorySlug } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextPage, setNextPage] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [activeDropdown, setActiveDropdown] = useState(null);

  // Filter States
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [sortBy, setSortBy] = useState(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.dropdown-container')) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Map category to banners
  const banners = {
    'pretty-bags': imgBagsBanner,
    'sunglasses': imgSunglassesBanner,
    'accessories': imgAccessoriesBanner,
    'perfumes': imgPerfumesBanner,
  };

  const currentBanner = banners[categorySlug];

  const buildQuery = () => {
    let query = supabase
      .from('products')
      .select('*, categories!inner(name, slug)', { count: 'exact' })
      .eq('categories.slug', categorySlug);

    if (selectedColor) {
      query = query.ilike('color', `%${selectedColor}%`);
    }
    if (selectedSize) {
      query = query.ilike('size', `%${selectedSize}%`);
    }
    if (selectedPrice) {
      if (selectedPrice === 'Under $100') {
        query = query.lt('price', 100);
      } else if (selectedPrice === '$100 - $300') {
        query = query.gte('price', 100).lte('price', 300);
      } else if (selectedPrice === 'Over $300') {
        query = query.gt('price', 300);
      }
    }

    if (sortBy) {
      if (sortBy === 'Newest') {
        query = query.order('created_at', { ascending: false });
      } else if (sortBy === 'Price: Low to High') {
        query = query.order('price', { ascending: true });
      } else if (sortBy === 'Price: High to Low') {
        query = query.order('price', { ascending: false });
      } else {
        query = query.order('id', { ascending: true });
      }
    } else {
      query = query.order('id', { ascending: true });
    }

    return query;
  };

  useEffect(() => {
    const fetchFirstPage = async () => {
      setLoading(true);
      try {
        const query = buildQuery();
        const { data, error, count } = await query.range(0, 11);

        if (error) throw error;

        setProducts((data || []).map(p => ({
          ...p,
          image: getProductImageUrl(p.image_url),
          category_name: p.categories?.name
        })));
        setTotalCount(count || 0);

        if (count > 12) setNextPage(1);
        else setNextPage(null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchFirstPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categorySlug, selectedColor, selectedSize, selectedPrice, sortBy]);

  const handleLoadMore = async () => {
    if (!nextPage) return;
    setLoadingMore(true);
    try {
      const start = nextPage * 12;
      const end = start + 11;
      const query = buildQuery();
      const { data, error, count } = await query.range(start, end);

      if (error) throw error;

      setProducts(prev => [
        ...prev,
        ...(data || []).map(p => ({
          ...p,
          image: getProductImageUrl(p.image_url),
          category_name: p.categories?.name
        }))
      ]);

      if (count > end + 1) setNextPage(nextPage + 1);
      else setNextPage(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading) return (
    <div className="bg-white min-h-screen pb-20 pt-40">
      <div className="max-w-[1440px] mx-auto px-6">
        {/* Simulated hero bar */}
        <div className="animate-pulse h-[35vh] sm:h-[45vh] rounded-[2rem] bg-gray-100 mb-12" />
        {/* Simulated toolbar */}
        <div className="h-16 border-b border-gray-100 mb-12" />
        <SkeletonGrid count={12} />
      </div>
    </div>
  );

  const availableFilters = [
    { name: 'Color', options: ['Black', 'Brown', 'Beige', 'Pink', 'White'] },
    { name: 'Size', options: ['Small', 'Medium', 'Large', 'One Size'] },
    { name: 'Price', options: ['Under $100', '$100 - $300', 'Over $300'] }
  ].filter(f => {
    if (categorySlug === 'perfumes' && (f.name === 'Color' || f.name === 'Size')) return false;
    if (categorySlug === 'accessories' && f.name === 'Size') return false;
    return true;
  });

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* ── Collection Hero Section (Detached & Premium) ── */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-32 sm:pt-40">
        <section className="relative h-[35vh] sm:h-[45vh] flex items-center justify-center overflow-hidden rounded-[2rem] shadow-lg bg-[#F5F5F5]">
          {/* Category Banner Background */}
          {currentBanner ? (
            <img 
              src={currentBanner} 
              alt={categorySlug} 
              className="absolute inset-0 w-full h-full object-cover object-center scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#E2E2E2] via-[#F5F5F5] to-[#E8E8E8] opacity-50" />
          )}
          
          {/* ── Overlays for Visibility ── */}
          {/* Top-down gradient for Navbar text (Pretty Gal logo) visibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/20" />
          
          <div className="relative z-10 text-center px-6">
            <nav className="flex items-center justify-center gap-2 text-[10px] tracking-[0.2em] uppercase text-white/80 mb-6 font-medium drop-shadow-sm">
              <Link to="/" className="hover:text-white transition-colors text-white/90">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white font-semibold">{categorySlug.replace(/-/g, ' ')}</span>
            </nav>
            
            <h1 className="text-5xl sm:text-7xl font-serif font-light text-white uppercase tracking-[0.1em] mb-4 drop-shadow-xl">
              {categorySlug.replace(/-/g, ' ')}
            </h1>
            <div className="w-16 h-px bg-white/40 mx-auto" />
          </div>
        </section>
      </div>

      {/* ── Toolbar: Sort & Filter ── */}
      <div className="sticky top-20 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button className="flex items-center gap-2 group">
              <Filter className="w-4 h-4 group-hover:text-gray-500 transition-colors" />
              <span className="text-[11px] font-bold uppercase tracking-widest">Filters</span>
            </button>
            <div className="hidden sm:flex items-center gap-6">
              {availableFilters.map(filter => (
                <div key={filter.name} className="relative dropdown-container">
                  <button 
                    onClick={() => setActiveDropdown(activeDropdown === filter.name ? null : filter.name)}
                    className={`text-[11px] font-medium uppercase tracking-widest transition-colors flex items-center gap-1 ${
                      activeDropdown === filter.name || 
                      (filter.name === 'Color' && selectedColor) || 
                      (filter.name === 'Size' && selectedSize) || 
                      (filter.name === 'Price' && selectedPrice) 
                      ? 'text-black font-bold' : 'text-gray-500 hover:text-black'
                    }`}
                  >
                    {filter.name} 
                    {((filter.name === 'Color' && selectedColor) || (filter.name === 'Size' && selectedSize) || (filter.name === 'Price' && selectedPrice)) && (
                      <span className="w-1.5 h-1.5 rounded-full bg-black ml-1" />
                    )}
                    <ChevronDown className={`w-3 h-3 transition-transform ${activeDropdown === filter.name ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {/* Dropdown Menu */}
                  {activeDropdown === filter.name && (
                    <div className="absolute top-full left-0 mt-6 w-56 bg-white border border-gray-100 shadow-xl rounded-md py-2 px-1 z-50 animate-in fade-in slide-in-from-top-2">
                      {filter.options.map(opt => {
                        const isActive = 
                          (filter.name === 'Color' && selectedColor === opt) ||
                          (filter.name === 'Size' && selectedSize === opt) ||
                          (filter.name === 'Price' && selectedPrice === opt);

                        return (
                          <button 
                            key={opt}
                            onClick={() => {
                              if (filter.name === 'Color') setSelectedColor(selectedColor === opt ? null : opt);
                              if (filter.name === 'Size') setSelectedSize(selectedSize === opt ? null : opt);
                              if (filter.name === 'Price') setSelectedPrice(selectedPrice === opt ? null : opt);
                              setActiveDropdown(null);
                            }}
                            className={`block w-full text-left px-4 py-3 text-[10px] uppercase tracking-wider transition-colors rounded-sm ${
                              isActive ? 'bg-gray-100 text-black font-bold' : 'text-gray-500 hover:bg-gray-50 hover:text-black'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-gray-400 uppercase tracking-widest hidden sm:inline">
              {totalCount} Items
            </span>
            <div className="relative dropdown-container text-right shadow-none">
              <button 
                onClick={() => setActiveDropdown(activeDropdown === 'Sort' ? null : 'Sort')}
                className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1 group"
              >
                Sort By <ChevronDown className={`w-3 h-3 transition-transform ${activeDropdown === 'Sort' ? 'rotate-180' : 'group-hover:translate-y-0.5'}`} />
              </button>
              
              {activeDropdown === 'Sort' && (
                <div className="absolute top-full right-0 mt-6 w-48 bg-white border border-gray-100 shadow-xl rounded-md py-2 px-1 z-50 animate-in fade-in slide-in-from-top-2 text-left">
                  {['Featured', 'Newest', 'Price: Low to High', 'Price: High to Low'].map(opt => (
                    <button 
                      key={opt} 
                      onClick={() => {
                        setSortBy(sortBy === opt ? null : opt);
                        setActiveDropdown(null);
                      }}
                      className={`block w-full text-left px-4 py-3 text-[10px] uppercase tracking-wider transition-colors rounded-sm ${
                        sortBy === opt ? 'bg-gray-100 text-black font-bold' : 'text-gray-500 hover:bg-gray-50 hover:text-black'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Product Grid ── */}
      <main className="max-w-[1440px] mx-auto px-6 mt-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-16">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Load More Section */}
        {nextPage && (
          <div className="mt-24 text-center">
            <button 
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="group relative inline-flex flex-col items-center gap-4"
            >
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-black group-hover:tracking-[0.4em] transition-all duration-500">
                {loadingMore ? 'Loading Collection...' : 'Discover More'}
              </span>
              <div className="w-px h-12 bg-gray-200 group-hover:bg-black transition-colors duration-500" />
            </button>
          </div>
        )}
        
        {products.length === 0 && !loading && (
          <div className="py-24 text-center">
            <p className="text-gray-400 font-serif italic text-lg tracking-wide uppercase">
              The collection is coming soon.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
