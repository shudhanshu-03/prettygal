import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Youtube, MapPin, Phone, Mail, ChevronRight, ArrowRight } from 'lucide-react';
import { useState } from 'react';

const footerLinks = {
  clientService: {
    title: 'Client Service',
    links: [
      { name: 'Contact Us', path: '/contact' },
      { name: 'Shipping & Delivery', path: '/shipping' },
      { name: 'Returns & Exchanges', path: '/returns' },
      { name: 'FAQ', path: '/faq' },
      { name: 'Order Tracking', path: '/tracking' },
    ],
  },
  theHouse: {
    title: 'The House',
    links: [
      { name: 'About Pretty Gal', path: '/about' },
      { name: 'Sustainability', path: '/sustainability' },
      { name: 'Ethics & Craftsmanship', path: '/ethics' },
      { name: 'Careers', path: '/careers' },
      { name: 'Press', path: '/press' },
    ],
  },
  boutiques: {
    title: 'Our Boutiques',
    links: [
      { name: 'Find a Boutique', path: '/store-locator' },
      { name: 'Book an Appointment', path: '/appointment' },
      { name: 'Boutique Services', path: '/boutique-services' },
      { name: 'Private Shopping', path: '/private-shopping' },
    ],
  },
  collections: {
    title: 'Collections',
    links: [
      { name: 'Women', path: '/category/womens' },
      { name: 'Men', path: '/category/mens' },
      { name: 'Bags & Wallets', path: '/category/bags/women' },
      { name: 'Jewelry & Timepieces', path: '/category/jewelry/earrings' },
      { name: 'Kids & Baby', path: '/category/kids/newborn' },
    ],
  },
};

const socialLinks = [
  { name: 'Instagram', icon: Instagram, url: '#' },
  { name: 'Facebook', icon: Facebook, url: '#' },
  { name: 'Twitter', icon: Twitter, url: '#' },
  { name: 'YouTube', icon: Youtube, url: '#' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-[#111] text-white mt-0">

      {/* ── NEWSLETTER SECTION ── */}
      <div className="border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
            
            {/* Left: Text */}
            <div className="lg:max-w-md">
              <h3 className="text-xs font-semibold tracking-[0.3em] uppercase text-white/50 mb-3">
                Newsletter
              </h3>
              <p className="text-2xl sm:text-3xl font-serif font-light tracking-wide leading-snug">
                Stay in the world of <span className="italic text-white/80">Pretty Gal</span>
              </p>
              <p className="text-sm text-white/40 mt-3 leading-relaxed">
                Be the first to discover new collections, exclusive events & personalized gifts.
              </p>
            </div>

            {/* Right: Input */}
            <div className="w-full lg:w-auto lg:min-w-[420px]">
              <form onSubmit={handleSubscribe} className="relative group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full bg-transparent border-b border-white/20 focus:border-white/60 text-white placeholder-white/30 py-4 pr-14 text-sm tracking-wide outline-none transition-all duration-500"
                  required
                />
                <button
                  type="submit"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-white/40 hover:text-white transition-colors duration-300"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="w-5 h-5 !stroke-[1.5] group-focus-within:translate-x-1 transition-transform duration-300" />
                </button>
              </form>
              {subscribed && (
                <p className="text-xs text-emerald-400 mt-3 tracking-wide animate-pulse">
                  Thank you for subscribing to Pretty Gal.
                </p>
              )}
              <p className="text-[11px] text-white/25 mt-3 leading-relaxed">
                By subscribing, you agree to our Privacy Policy and consent to receive updates.
              </p>
            </div>
          </div>
        </div>
      </div>


      {/* ── MAIN FOOTER LINKS ── */}
      <div className="border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-14 lg:py-16">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
            {Object.values(footerLinks).map((section) => (
              <div key={section.title}>
                <h4 className="text-xs font-semibold tracking-[0.25em] uppercase text-white/50 mb-6">
                  {section.title}
                </h4>
                <ul className="space-y-3">
                  {section.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.path}
                        className="group flex items-center text-sm text-white/60 hover:text-white transition-colors duration-300"
                      >
                        <span className="relative">
                          {link.name}
                          <span className="absolute bottom-0 left-0 w-0 h-px bg-white/40 group-hover:w-full transition-all duration-500" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>


      {/* ── SOCIAL + CONTACT + REGION ── */}
      <div className="border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10 lg:py-12">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">

            {/* Social Icons */}
            <div className="flex items-center gap-5">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-white/50 hover:text-white hover:border-white/40 hover:bg-white/5 transition-all duration-300"
                    aria-label={social.name}
                  >
                    <Icon className="w-4 h-4 !stroke-[1.5]" />
                  </a>
                );
              })}
            </div>

            {/* Contact Info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 text-sm text-white/40">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 !stroke-[1.5]" />
                <span className="tracking-wide">+1 (800) PRETTY-GAL</span>
              </div>
              <div className="hidden sm:block w-px h-4 bg-white/15" />
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 !stroke-[1.5]" />
                <span className="tracking-wide">concierge@prettygal.com</span>
              </div>
            </div>

            {/* Region Placeholder */}
            <div className="flex items-center gap-2 text-sm text-white/30 cursor-default">
              <MapPin className="w-3.5 h-3.5 !stroke-[1.5]" />
              <span className="tracking-wide">India — English</span>
              <ChevronRight className="w-3 h-3 !stroke-[1.5]" />
            </div>
          </div>
        </div>
      </div>


      {/* ── BOTTOM BAR ── */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Brand + Copyright */}
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <span className="text-sm font-serif tracking-[0.3em] uppercase text-white/30">
              Pretty Gal
            </span>
            <span className="hidden sm:block text-white/10">|</span>
            <p className="text-xs text-white/20 tracking-wide">
              &copy; {new Date().getFullYear()} Pretty Gal. All rights reserved.
            </p>
          </div>

          {/* Legal Links */}
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-xs text-white/25 hover:text-white/50 tracking-wide transition-colors duration-300">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-xs text-white/25 hover:text-white/50 tracking-wide transition-colors duration-300">
              Terms of Service
            </Link>
            <Link to="/cookies" className="text-xs text-white/25 hover:text-white/50 tracking-wide transition-colors duration-300">
              Cookie Settings
            </Link>
          </div>
        </div>
      </div>

    </footer>
  );
}
