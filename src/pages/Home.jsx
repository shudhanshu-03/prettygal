import { Link } from 'react-router-dom';
import imgBags from '../assets/grid_bags.png';
import imgPerfumes from '../assets/grid_perfumes.png';
import imgSunglasses from '../assets/grid_sunglasses.png';
import imgAccessories from '../assets/grid_accessories.png';
import imgHerCustom from '../assets/for_her_custom.png';
import imgHimCustom from '../assets/for_him_custom.png';
import imgNewArrivalsGirls from '../assets/new_arrivals_girls.png';
import imgNewArrivalsBoys from '../assets/new_arrivals_boys.png';
import imgBoutique from '../assets/boutique_display.png';

const categories = [
  { name: 'THE PRETTY BAGS', slug: 'pretty-bags', image: imgBags },
  { name: 'SUNGLASSES', slug: 'sunglasses', image: imgSunglasses },
  { name: 'ACCESSORIES', slug: 'accessories', image: imgAccessories },
  { name: 'PERFUMES', slug: 'perfumes', image: imgPerfumes },
];

export default function Home() {
  return (
    <div>
      {/* ── Full-screen Hero Section (covers navbar) ── */}
      <section className="relative w-full h-screen overflow-hidden">
        {/* Background Image */}
        <img
          src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2070&auto=format&fit=crop"
          alt="Pretty Gal – Define Your Style"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Dark gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/60" />

        {/* Hero Content - Repositioned to bottom center */}
        <div className="relative z-10 flex flex-col items-center justify-end h-full text-center px-6 pb-24">
          <p className="text-xs sm:text-sm font-medium text-white/90 tracking-[0.2em] uppercase mb-4 animate-fade-in-up">
            Summer 26
          </p>
          <button className="px-8 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white font-semibold text-xs uppercase tracking-widest rounded-full shadow-xl hover:bg-white hover:text-black transform hover:-translate-y-1 transition-all duration-300 animate-fade-in-up animation-delay-100">
            Shop Now
          </button>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex items-start justify-center p-1.5">
            <div className="w-1.5 h-3 bg-white/70 rounded-full animate-scroll-dot" />
          </div>
        </div>
      </section>

      {/* ── Category Cards ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h3 className="text-4xl sm:text-5xl font-medium text-gray-900 mb-4 uppercase tracking-[0.2em] font-serif">
            Shop by Category
          </h3>
          <p className="text-gray-500 max-w-lg mx-auto">
            Discover our carefully curated collections designed for every occasion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {categories.map((cat) => (
            <Link 
              key={cat.slug} 
              to={`/category/${cat.slug}`}
              className="group relative h-[350px] sm:h-[450px] lg:h-[500px] w-full overflow-hidden rounded-2xl block shadow-lg"
            >
              <img 
                src={cat.image} 
                alt={cat.name} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-90" />
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <span className="text-white/80 text-[10px] font-semibold tracking-widest uppercase mb-2 drop-shadow-md opacity-0 translate-y-4 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0">
                  Explore Collection
                </span>
                <h4 className="text-2xl font-light text-white drop-shadow-lg transform transition-transform duration-500 group-hover:-translate-y-2 uppercase tracking-widest font-serif">
                  {cat.name}
                </h4>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── For Him & For Her Section ── */}
      <section className="w-full pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 h-[85vh] lg:h-[100vh]">
          {/* For Her */}
          <Link 
            to="/category/womens"
            className="group relative h-full w-full overflow-hidden block"
          >
            <img 
              src={imgHerCustom} 
              alt="For Her" 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            {/* Elegant overlays */}
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80" />
            
            <div className="absolute inset-0 flex flex-col items-center justify-end text-center pb-8 lg:pb-10 overflow-hidden">
              <div className="flex flex-col items-center transform transition-transform duration-700 ease-out translate-y-6 group-hover:-translate-y-1">
                <h3 className="text-3xl lg:text-4xl font-light text-white uppercase tracking-[0.2em] drop-shadow-2xl font-serif">
                  For Her
                </h3>
                
                {/* Collection CTA */}
                <div className="mt-6 transition-all duration-700 ease-out opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0">
                  <span className="px-8 py-3 border border-white text-white font-semibold text-[10px] uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-colors block">
                    Shop Collection
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* For Him */}
          <Link 
            to="/category/mens"
            className="group relative h-full w-full overflow-hidden block"
          >
            <img 
              src={imgHimCustom} 
              alt="For Him" 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            {/* Elegant overlays */}
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80" />
            
            <div className="absolute inset-0 flex flex-col items-center justify-end text-center pb-8 lg:pb-10 overflow-hidden">
              <div className="flex flex-col items-center transform transition-transform duration-700 ease-out translate-y-6 group-hover:-translate-y-1">
                <h3 className="text-3xl lg:text-4xl font-light text-white uppercase tracking-[0.2em] drop-shadow-2xl font-serif">
                  For Him
                </h3>
                
                {/* Collection CTA */}
                <div className="mt-6 transition-all duration-700 ease-out opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0">
                  <span className="px-8 py-3 border border-white text-white font-semibold text-[10px] uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-colors block">
                    Shop Collection
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* ── New Arrivals Section ── */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-16 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16">
          
          {/* Girls */}
          <div className="flex flex-col items-center w-full">
            {/* The Card/Frame */}
            <Link to="/category/womens" className="w-full aspect-[3/4] p-5 sm:p-7 border border-gray-200 bg-[#fafafa] shadow-md group block overflow-hidden">
              <div className="w-full h-full overflow-hidden relative">
                <img 
                  src={imgNewArrivalsGirls} 
                  alt="New Arrival for Girls" 
                  className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-700" />
              </div>
            </Link>
            
            {/* Text Outside */}
            <div className="mt-8 text-center flex flex-col items-center animate-fade-in-up">
              <h3 className="text-base sm:text-lg font-light text-gray-900 uppercase tracking-[0.2em] font-serif mb-4">
                New Arrival for Girls
              </h3>
              <Link to="/category/womens" className="text-[10px] text-gray-500 uppercase tracking-[0.25em] hover:text-black transition-colors border-b border-transparent hover:border-gray-400 pb-1">
                Discover More
              </Link>
            </div>
          </div>

          {/* Boys */}
          <div className="flex flex-col items-center w-full mt-12 md:mt-0">
            {/* The Card/Frame */}
            <Link to="/category/mens" className="w-full aspect-[3/4] p-5 sm:p-7 border border-gray-200 bg-[#fafafa] shadow-md group block overflow-hidden">
              <div className="w-full h-full overflow-hidden relative">
                <img 
                  src={imgNewArrivalsBoys} 
                  alt="New Arrivals for Boys" 
                  className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-700" />
              </div>
            </Link>
            
            {/* Text Outside */}
            <div className="mt-8 text-center flex flex-col items-center animate-fade-in-up animation-delay-200">
              <h3 className="text-base sm:text-lg font-light text-gray-900 uppercase tracking-[0.2em] font-serif mb-4">
                New Arrivals for Boys
              </h3>
              <Link to="/category/mens" className="text-[10px] text-gray-500 uppercase tracking-[0.25em] hover:text-black transition-colors border-b border-transparent hover:border-gray-400 pb-1">
                Discover More
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* ── Boutique Section (1x1) ── True 100% Full-Bleed Showcase ── */}
      <section className="w-full overflow-x-hidden pb-10">
        <div className="w-full flex flex-col items-center">
          {/* Entire frame block is now strictly 100% of the screen width */}
          <div className="w-full relative pt-2 sm:pt-4 px-0 pb-16 sm:pb-24 border-y border-gray-200 bg-[#fafafa] shadow-none group overflow-hidden">
            <div className="mx-2 sm:mx-6 h-[60vh] sm:h-[80vh] lg:h-[90vh] overflow-hidden relative">
              <img 
                src={imgBoutique} 
                alt="Pretty Gal Boutique" 
                className="w-full h-full object-cover transition-transform duration-[2.5s] ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-black/20 transition-colors duration-700" />
            </div>
            
            {/* Centered Text on the frame - Bottom Center Area */}
            <div className="mt-12 sm:mt-16 text-center flex flex-col items-center animate-fade-in-up">
              <h3 className="text-xl sm:text-2xl lg:text-4xl font-light text-gray-900 uppercase tracking-[0.25em] font-serif mb-4">
                The Heritage Boutique
              </h3>
              <p className="text-[9px] sm:text-[11px] text-gray-400 uppercase tracking-[0.15em] mb-8 max-w-2xl leading-relaxed">
                Experience our signature flagship sanctuary, where ancient heritage meets the pulse of contemporary elegance.
              </p>
              <Link to="/about" className="text-[11px] text-gray-900 font-bold uppercase tracking-[0.25em] hover:text-black transition-colors border-b-2 border-black pb-2">
                Explore the Space
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Animations */}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }
        .animation-delay-100 { animation-delay: 0.1s; }
        .animation-delay-200 { animation-delay: 0.2s; }
        .animation-delay-300 { animation-delay: 0.35s; }
        @keyframes scroll-dot {
          0%, 100% { opacity: 0.3; transform: translateY(0); }
          50% { opacity: 1; transform: translateY(6px); }
        }
        .animate-scroll-dot {
          animation: scroll-dot 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
