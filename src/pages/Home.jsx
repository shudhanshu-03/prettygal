import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import imgBags from '../assets/grid_bags.png';
import imgPerfumes from '../assets/grid_perfumes.png';
import imgSunglasses from '../assets/grid_sunglasses.png';
import imgAccessories from '../assets/grid_accessories.png';
import imgHerCustom from '../assets/for_her_custom.png';
import imgHimCustom from '../assets/for_him_custom.png';
import imgNewArrivalsGirls from '../assets/new_arrivals_girls.png';
import imgNewArrivalsBoys from '../assets/new_arrivals_boys.png';
import imgBoutique from '../assets/boutique_display.png';
import imgHeritageHero from '../assets/heritage_monogram_hero.png';

const categories = [
  { name: 'THE PRETTY BAGS', slug: 'pretty-bags', image: imgBags },
  { name: 'SUNGLASSES', slug: 'sunglasses', image: imgSunglasses },
  { name: 'ACCESSORIES', slug: 'accessories', image: imgAccessories },
  { name: 'PERFUMES', slug: 'perfumes', image: imgPerfumes },
];

export default function Home() {
  return (
    <div>
      {/* ── Full-screen Hero Section ── */}
      <section className="relative w-full h-[100vh] overflow-hidden bg-pg-pearl">
        <motion.img
          initial={{ scale: 1.15, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.5, ease: [0.22, 1, 0.36, 1] }}
          src={imgHeritageHero}
          alt="Pretty Gal Heritage"
          className="absolute inset-0 w-full h-full object-cover object-top sm:object-center pt-24 sm:pt-0"
        />

        {/* LV-style Cinematic Typography: Centered at Bottom */}
        <div className="absolute inset-x-0 bottom-24 z-10 flex flex-col items-center text-center px-6">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.8, ease: "easeOut" }}
            className="max-w-4xl space-y-10"
          >
            <div className="space-y-4">
              <p className="text-[10px] sm:text-[11px] font-bold text-pg-onyx/80 tracking-[0.8em] uppercase">
                The Heritage Collection
              </p>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif text-pg-onyx tracking-widest uppercase leading-tight">
                 Maison <br /> <span className="italic font-light opacity-80">Pretty Gal</span>
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link 
                to="/category/womens" 
                className="group relative px-14 py-4 bg-pg-onyx text-white font-bold text-[10px] uppercase tracking-[0.4em] transition-all duration-500 hover:bg-pg-gold"
              >
                Discover RTW
              </Link>
              <Link 
                to="/appointment" 
                className="group relative px-14 py-4 border border-pg-onyx/40 text-pg-onyx font-bold text-[10px] uppercase tracking-[0.4em] transition-all duration-500 hover:bg-pg-onyx hover:text-white"
              >
                In-Boutique
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Subtle Bottom Glow for Typography Clarity */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-pg-pearl/80 via-pg-pearl/20 to-transparent pointer-events-none" />
      </section>

      {/* ── Category Cards ── */}
      <section className="max-w-[1600px] mx-auto px-6 lg:px-12 py-32 bg-pg-pearl">
        <div className="flex flex-col lg:flex-row items-end justify-between mb-24 gap-8">
          <div className="max-w-2xl">
            <h3 className="text-4xl sm:text-6xl font-serif text-pg-onyx uppercase tracking-[0.1em] mb-6">
              The Boutique <br /> <span className="italic font-light opacity-60">Collections</span>
            </h3>
            <p className="text-[13px] text-pg-onyx/60 uppercase tracking-[0.1em] leading-relaxed max-w-lg">
              Explore our curation of high-fashion essentials, from handcrafted leather goods to artisanal perfumes.
            </p>
          </div>
          <Link to="/category/womens" className="pb-2 border-b-2 border-pg-gold text-[10px] font-bold uppercase tracking-[0.3em] text-pg-onyx hover:opacity-70 transition-opacity">
            Discover All
          </Link>
        </div>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.15 }
            }
          }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.slug}
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
              }}
            >
              <Link 
                to={`/category/${cat.slug}`}
                className="group relative aspect-[3/4] w-full overflow-hidden block"
              >
                <img 
                  src={cat.image} 
                  alt={cat.name} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-pg-onyx/0 group-hover:bg-pg-onyx/30 transition-all duration-700" />
                <div className="absolute inset-x-0 bottom-0 p-10 flex flex-col justify-end translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                  <span className="text-white/60 text-[9px] font-bold tracking-[0.3em] uppercase mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    {idx + 1}. Series
                  </span>
                  <h4 className="text-xl sm:text-2xl font-serif text-white uppercase tracking-[0.2em]">
                    {cat.name}
                  </h4>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── For Him & For Her Section ── */}
      <section className="w-full pb-20">
        <div className="grid grid-cols-2 h-[60vh] md:h-[85vh] lg:h-[100vh]">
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
                <h3 className="text-2xl md:text-3xl lg:text-4xl font-light text-white uppercase tracking-[0.2em] drop-shadow-2xl font-serif">
                  For Her
                </h3>
                
                {/* Collection CTA */}
                <div className="mt-6 transition-all duration-700 ease-out opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0">
                  <span className="px-4 md:px-8 py-3 border border-white text-white font-semibold text-[8px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] hover:bg-white hover:text-black transition-colors block">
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
                <h3 className="text-2xl md:text-3xl lg:text-4xl font-light text-white uppercase tracking-[0.2em] drop-shadow-2xl font-serif">
                  For Him
                </h3>
                
                {/* Collection CTA */}
                <div className="mt-6 transition-all duration-700 ease-out opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0">
                  <span className="px-4 md:px-8 py-3 border border-white text-white font-semibold text-[8px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] hover:bg-white hover:text-black transition-colors block">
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
        /* Minimalist fallback or base styles if needed */
      `}</style>
    </div>
  );
}
