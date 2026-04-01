import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Navigation } from 'lucide-react';

const STORES = [
  {
    city: 'Mumbai',
    name: 'Pretty Gal Flagship – Mumbai',
    address: 'Pretty Gal Heritage House, Nariman Point, Mumbai 400021',
    phone: '+91 022 6789 1234',
    hours: '11:00 AM – 8:00 PM',
    mapUrl: 'https://images.unsplash.com/photo-1526772662000-3f88f10c05fe?q=80&w=1000&auto=format&fit=crop' // Minimal architecture shot
  },
  {
    city: 'New Delhi',
    name: 'Pretty Gal – Chanakyapuri',
    address: 'Shanti Path, Diplomatic Enclave, New Delhi 110021',
    phone: '+91 011 4567 8910',
    hours: '10:00 AM – 9:00 PM',
    mapUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=1000&auto=format&fit=crop'
  },
  {
    city: 'Bangalore',
    name: 'Pretty Gal – Lavelle Road',
    address: 'UB City Towers Extension, Lavelle Road, Bangalore 560001',
    phone: '+91 080 3456 7890',
    hours: '11:00 AM – 8:30 PM',
    mapUrl: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?q=80&w=1000&auto=format&fit=crop'
  },
  {
    city: 'Hyderabad',
    name: 'Pretty Gal – Banjara Hills',
    address: 'Road No. 1, Luxury Row, Banjara Hills, Hyderabad 500034',
    phone: '+91 040 2345 6789',
    hours: '10:30 AM – 8:00 PM',
    mapUrl: 'https://images.unsplash.com/photo-1601594056230-01f464eb7831?q=80&w=1000&auto=format&fit=crop'
  },
  {
    city: 'Chennai',
    name: 'Pretty Gal – Boat Club',
    address: 'Adyar Gate Road, Chennai 600018',
    phone: '+91 044 5678 9012',
    hours: '11:00 AM – 7:30 PM',
    mapUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1000&auto=format&fit=crop'
  }
];

export default function StoreLocatorPage() {
  return (
    <div className="bg-white min-h-screen pt-32 pb-20 pg-page-enter">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="text-center mb-16 px-4">
          <h1 className="text-4xl md:text-6xl font-serif font-light tracking-[0.2em] text-gray-900 uppercase mb-4">
            Store Locator
          </h1>
          <p className="text-gray-400 font-light tracking-[0.2em] text-[10px] uppercase max-w-lg mx-auto leading-loose mb-12">
            Find the closest Pretty Gal sanctuary to explore our latest collections in person.
          </p>
          <div className="w-full h-[300px] md:h-[450px] relative overflow-hidden bg-gray-100 group shadow-lg">
            <img 
              src="https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?q=80&w=2070&auto=format&fit=crop" 
              alt="Global Boutiques" 
              className="w-full h-full object-cover grayscale opacity-50 transition-transform duration-[3s] group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white/80 backdrop-blur-md px-10 py-6 border border-white/20 shadow-2xl">
                <p className="text-[11px] font-semibold tracking-[0.4em] uppercase text-black">Our Indian Boutiques</p>
              </div>
            </div>
          </div>
        </div>

        {/* Store List */}
        <div className="space-y-32 mt-24">
          {STORES.map((store, idx) => (
            <div 
              key={store.city} 
              className={`flex flex-col lg:flex-row items-center gap-12 lg:gap-24 ${idx % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}
            >
              {/* Store Visual (Mock Map/Architecture) */}
              <div className="w-full lg:w-1/2 relative group overflow-hidden h-[400px] bg-gray-50 border border-gray-100">
                <img 
                  src={store.mapUrl} 
                  alt={store.name} 
                  className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-700" />
                <div className="absolute bottom-6 right-6">
                   <div className="bg-white p-4 shadow-xl border border-gray-100 flex items-center space-x-3 group-hover:-translate-y-2 transition-transform duration-500">
                      <Navigation className="w-4 h-4 text-black" />
                      <span className="text-[9px] font-bold uppercase tracking-widest">Get Directions</span>
                   </div>
                </div>
              </div>

              {/* Store Info */}
              <div className="w-full lg:w-1/2 space-y-10 px-4">
                <div className="space-y-4">
                  <h2 className="text-[11px] text-gray-400 font-semibold tracking-[0.4em] uppercase">{store.city}</h2>
                  <h3 className="text-3xl font-serif font-light text-gray-900 uppercase tracking-widest">{store.name}</h3>
                </div>

                <div className="space-y-8">
                  <div className="flex items-start space-x-4">
                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] mb-1">Address</p>
                      <p className="text-sm font-light text-gray-900 leading-relaxed">{store.address}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="flex items-start space-x-4">
                      <Phone className="w-4 h-4 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] mb-1">Enquiries</p>
                        <p className="text-sm font-light text-gray-900">{store.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-4">
                      <Clock className="w-4 h-4 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] mb-1">Opening Hours</p>
                        <p className="text-sm font-light text-gray-900">{store.hours}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row gap-4">
                  <Link 
                    to="/appointment" 
                    className="px-10 py-4 bg-black text-white text-[10px] font-semibold uppercase tracking-[0.3em] hover:bg-gray-800 transition-all text-center"
                  >
                    Book an Appointment
                  </Link>
                  <button className="px-10 py-4 bg-transparent border border-gray-200 text-gray-500 text-[10px] font-semibold uppercase tracking-[0.3em] hover:border-black hover:text-black transition-all">
                    Explore Store
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
