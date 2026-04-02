import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Scissors, Sparkles, ShoppingBag } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const BOUTIQUES = [
  { id: 'mumbai', name: 'Pretty Gal Flagship – Mumbai (Colaba)', address: 'Heritage House, Nariman Point' },
  { id: 'delhi', name: 'Pretty Gal – New Delhi (Chanakyapuri)', address: 'Shanti Path, Diplomatic Enclave' },
  { id: 'bangalore', name: 'Pretty Gal – Bangalore (Lavelle Road)', address: 'UB City Towers Extension' },
  { id: 'hyderabad', name: 'Pretty Gal – Hyderabad (Banjara Hills)', address: 'Road No. 1, Luxury Row' },
  { id: 'chennai', name: 'Pretty Gal – Chennai (Boat Club)', address: 'Adyar Gate Road' },
];

const SERVICES = [
  { id: 'styling', name: 'Personal Styling', icon: Sparkles, description: 'A tailored session with our head stylist to define your unique aesthetic.' },
  { id: 'care', name: 'Leather Goods Care', icon: ShoppingBag, description: 'Professional consultation on the maintenance and restoration of your Pretty Gal pieces.' },
  { id: 'bespoke', name: 'Bespoke Consultation', icon: Scissors, description: 'Explore our made-to-order services for exclusive, one-of-a-kind creations.' },
];

export default function AppointmentPage() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    boutique: '',
    service: '',
    date: '',
    time: '',
    name: '',
    email: ''
  });

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('appointments')
        .insert({
          boutique: formData.boutique,
          service: formData.service,
          appointment_date: formData.date,
          appointment_time: formData.time,
          name: formData.name,
          email: formData.email,
          user_id: user ? user.id : null,
        });

      if (error) throw error;
      
      nextStep(); // Go to success step
    } catch (error) {
      console.error('Error booking appointment:', error);
      showToast('There was an issue booking your appointment. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelect = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };


  return (
    <div className="bg-white min-h-screen pt-32 pb-20 px-6 sm:px-12 lg:px-24 pg-page-enter">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-serif font-light tracking-[0.2em] text-gray-900 uppercase mb-6">
            The Boutique Experience
          </h1>
          <p className="text-gray-500 font-light tracking-[0.2em] text-[10px] uppercase max-w-lg mx-auto leading-loose">
            Immerse yourself in the world of Pretty Gal with a private, personalized appointment at one of our sanctuaries.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-center mb-16 space-x-12">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-[10px] transition-colors duration-500 ${step >= s ? 'bg-black border-black text-white' : 'border-gray-200 text-gray-400'}`}>
                {s}
              </div>
              {s < 3 && <div className={`w-12 h-px mx-4 transition-colors duration-500 ${step > s ? 'bg-black' : 'bg-gray-100'}`}></div>}
            </div>
          ))}
        </div>

        <div className="bg-[#fafafa] border border-gray-100 p-8 md:p-16 min-h-[500px] shadow-sm relative overflow-hidden transition-all duration-500">
          
          {/* Step 1: Boutique & Service */}
          {step === 1 && (
            <div className="space-y-12 animate-fade-in">
              <section>
                <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-900 mb-8 border-b border-gray-200 pb-4">
                  Select Your Sanctuary
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {BOUTIQUES.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => handleSelect('boutique', b.id)}
                      className={`p-6 text-left border transition-all duration-300 ${formData.boutique === b.id ? 'border-black bg-white ring-1 ring-black' : 'border-gray-200 hover:border-gray-400'}`}
                    >
                      <p className="text-sm font-light text-gray-900">{b.name}</p>
                      <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">{b.address}</p>
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-900 mb-8 border-b border-gray-200 pb-4">
                  Choose a Service
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {SERVICES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => handleSelect('service', s.id)}
                      className={`p-6 text-center border transition-all duration-300 flex flex-col items-center ${formData.service === s.id ? 'border-black bg-white ring-1 ring-black' : 'border-gray-200 hover:border-gray-400'}`}
                    >
                      <s.icon className={`w-6 h-6 mb-4 transition-colors ${formData.service === s.id ? 'text-black' : 'text-gray-400'}`} />
                      <p className="text-sm font-light text-gray-900 mb-2">{s.name}</p>
                      <p className="text-[9px] text-gray-400 leading-relaxed uppercase tracking-tight">{s.description}</p>
                    </button>
                  ))}
                </div>
              </section>

              <div className="flex justify-end pt-8">
                <button
                  disabled={!formData.boutique || !formData.service}
                  onClick={nextStep}
                  className="px-12 py-4 bg-black text-white text-[10px] font-semibold uppercase tracking-[0.3em] hover:bg-gray-800 transition-all disabled:bg-gray-200 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Date & Contact */}
          {step === 2 && (
            <div className="space-y-12 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <section>
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-900 mb-8 border-b border-gray-200 pb-4">
                    Preferred Schedule
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase tracking-widest mb-2 block">Select Date</label>
                      <input 
                        type="date" 
                        value={formData.date}
                        onChange={(e) => handleSelect('date', e.target.value)}
                        className="w-full bg-transparent border-gray-200 focus:border-black focus:ring-0 text-sm font-light py-3 px-0 border-t-0 border-x-0 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase tracking-widest mb-2 block">Select Time</label>
                      <select 
                        value={formData.time}
                        onChange={(e) => handleSelect('time', e.target.value)}
                        className="w-full bg-transparent border-gray-200 focus:border-black focus:ring-0 text-sm font-light py-3 px-0 border-t-0 border-x-0 transition-colors appearance-none"
                      >
                        <option value="">Choose a time slot</option>
                        <option value="11:00">11:00 AM</option>
                        <option value="13:00">01:00 PM</option>
                        <option value="15:00">03:00 PM</option>
                        <option value="17:00">05:00 PM</option>
                        <option value="19:00">07:00 PM</option>
                      </select>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-900 mb-8 border-b border-gray-200 pb-4">
                    Your Information
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase tracking-widest mb-2 block">Full Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Aditi Sharma"
                        value={formData.name}
                        onChange={(e) => handleSelect('name', e.target.value)}
                        className="w-full bg-transparent border-gray-200 focus:border-black focus:ring-0 text-sm font-light py-3 px-0 border-t-0 border-x-0 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase tracking-widest mb-2 block">Email Address</label>
                      <input 
                        type="email" 
                        placeholder="aditi@example.com"
                        value={formData.email}
                        onChange={(e) => handleSelect('email', e.target.value)}
                        className="w-full bg-transparent border-gray-200 focus:border-black focus:ring-0 text-sm font-light py-3 px-0 border-t-0 border-x-0 transition-colors"
                      />
                    </div>
                  </div>
                </section>
              </div>

              <div className="flex justify-between pt-8">
                <button
                  onClick={prevStep}
                  className="px-8 py-4 bg-transparent border border-gray-200 text-gray-500 text-[10px] font-semibold uppercase tracking-[0.3em] hover:border-black hover:text-black transition-all"
                >
                  Back
                </button>
                <button
                  disabled={isSubmitting || !formData.date || !formData.time || !formData.name || !formData.email}
                  onClick={handleSubmit}
                  className="px-12 py-4 bg-black text-white text-[10px] font-semibold uppercase tracking-[0.3em] hover:bg-gray-800 transition-all disabled:bg-gray-200 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Confirming...' : 'Confirm Request'}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <div className="flex flex-col items-center justify-center text-center animate-fade-in py-12">
              <div className="w-20 h-20 border border-black rounded-full flex items-center justify-center mb-8 relative">
                <Sparkles className="w-8 h-8 text-black animate-pulse" />
                <div className="absolute inset-0 border border-black rounded-full animate-ping opacity-20"></div>
              </div>
              <h2 className="text-3xl font-serif font-light text-gray-900 uppercase tracking-[0.2em] mb-6">
                Request Sent
              </h2>
              <p className="text-[11px] text-gray-500 uppercase tracking-[0.2em] max-w-sm mx-auto leading-relaxed mb-10">
                Your request for a session at {BOUTIQUES.find(b => b.id === formData.boutique)?.name} has been received. 
                An advisor will contact you shortly to confirm your visit.
              </p>
              <button
                onClick={() => window.location.href = '/'}
                className="px-12 py-4 border border-black text-black text-[10px] font-semibold uppercase tracking-[0.3em] hover:bg-black hover:text-white transition-all transform hover:-translate-y-1"
              >
                Return Home
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
