import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          user_id: user ? user.id : null,
        });

      if (error) throw error;
      
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      console.error('Error sending message:', error);
      showToast('There was an issue sending your message. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="bg-white min-h-screen pt-32 pb-20 px-6 sm:px-12 lg:px-24 pg-page-enter">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-7xl font-serif font-light tracking-widest text-gray-900 uppercase mb-6">
            Contact Us
          </h1>
          <div className="w-24 h-px bg-gray-300 mx-auto mb-8"></div>
          <p className="text-gray-500 font-light tracking-widest text-xs uppercase max-w-lg mx-auto leading-loose">
            Our advisors are at your disposal to provide you with personalized advice and answer your questions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
          {/* Contact Details */}
          <div className="space-y-16">
            <section>
              <h2 className="text-xs font-semibold tracking-[0.3em] uppercase text-gray-900 mb-8 flex items-center">
                <span className="w-8 h-px bg-black mr-4"></span>
                Client Services
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="flex items-start space-x-4">
                  <Phone className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">By Phone</p>
                    <p className="text-sm font-light text-gray-900">+91 022 6789 1234</p>
                    <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                      Monday to Saturday: 10am - 8pm<br />
                      Sunday: 11am - 7pm
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Mail className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">By Email</p>
                    <p className="text-sm font-light text-gray-900">clientservice@prettygal.in</p>
                    <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                      We aim to respond to all inquiries within 24 hours.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xs font-semibold tracking-[0.3em] uppercase text-gray-900 mb-8 flex items-center">
                <span className="w-8 h-px bg-black mr-4"></span>
                Headquarters
              </h2>
              <div className="flex items-start space-x-4">
                <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Corporate Office</p>
                  <p className="text-sm font-light text-gray-900 leading-loose">
                    Pretty Gal Heritage House<br />
                    Nariman Point, Mumbai 400021<br />
                    Maharashtra, India
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xs font-semibold tracking-[0.3em] uppercase text-gray-900 mb-8 flex items-center">
                <span className="w-8 h-px bg-black mr-4"></span>
                Follow Us
              </h2>
              <div className="flex space-x-8 text-[10px] tracking-[0.2em] uppercase text-gray-500">
                <a href="#" className="hover:text-black transition-colors">Instagram</a>
                <a href="#" className="hover:text-black transition-colors">Pinterest</a>
                <a href="#" className="hover:text-black transition-colors">LinkedIn</a>
              </div>
            </section>
          </div>

          {/* Contact Form */}
          <div className="bg-[#fafafa] p-10 md:p-16 border border-gray-100 shadow-sm relative overflow-hidden">
            {submitted && (
              <div className="absolute inset-0 bg-white/95 z-20 flex flex-col items-center justify-center text-center p-8 animate-fade-in">
                <div className="w-16 h-16 border border-black rounded-full flex items-center justify-center mb-6">
                  <div className="w-8 h-px bg-black rotate-45 absolute"></div>
                  <div className="w-8 h-px bg-black -rotate-45 absolute"></div>
                  {/* Just a simple cross-like check or something elegant */}
                  <span className="text-2xl">✓</span>
                </div>
                <h3 className="text-2xl font-serif font-light uppercase tracking-widest mb-4">Message Sent</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest leading-loose">
                  Thank you for contacting Pretty Gal.<br />
                  Our advisors will get back to you shortly.
                </p>
              </div>
            )}

            <h2 className="text-2xl font-serif font-light text-gray-900 uppercase tracking-widest mb-12">
              Send a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="relative">
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder=" "
                  className="block w-full px-0 py-2 bg-transparent border-t-0 border-x-0 border-b border-gray-200 focus:ring-0 focus:border-black transition-colors text-sm font-light placeholder-transparent peer"
                />
                <label
                  htmlFor="name"
                  className="absolute left-0 -top-3.5 text-[10px] text-gray-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:text-gray-900"
                >
                  Full Name
                </label>
              </div>

              <div className="relative">
                <input
                  type="email"
                  name="email"
                  id="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder=" "
                  className="block w-full px-0 py-2 bg-transparent border-t-0 border-x-0 border-b border-gray-200 focus:ring-0 focus:border-black transition-colors text-sm font-light placeholder-transparent peer"
                />
                <label
                  htmlFor="email"
                  className="absolute left-0 -top-3.5 text-[10px] text-gray-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:text-gray-900"
                >
                  Email Address
                </label>
              </div>

              <div className="relative">
                <input
                  type="text"
                  name="subject"
                  id="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder=" "
                  className="block w-full px-0 py-2 bg-transparent border-t-0 border-x-0 border-b border-gray-200 focus:ring-0 focus:border-black transition-colors text-sm font-light placeholder-transparent peer"
                />
                <label
                  htmlFor="subject"
                  className="absolute left-0 -top-3.5 text-[10px] text-gray-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:text-gray-900"
                >
                  Subject
                </label>
              </div>

              <div className="relative">
                <textarea
                  name="message"
                  id="message"
                  required
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder=" "
                  className="block w-full px-0 py-2 bg-transparent border-t-0 border-x-0 border-b border-gray-200 focus:ring-0 focus:border-black transition-colors text-sm font-light placeholder-transparent peer resize-none"
                ></textarea>
                <label
                  htmlFor="message"
                  className="absolute left-0 -top-3.5 text-[10px] text-gray-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:text-gray-900"
                >
                  Your Message
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-black text-white text-[10px] font-semibold uppercase tracking-[0.3em] hover:bg-gray-800 transition-colors mt-8 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
