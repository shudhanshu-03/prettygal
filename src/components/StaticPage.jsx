import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function StaticPage({ title, children }) {
  return (
    <div className="min-h-screen bg-[#f9f9f9] pt-32 pb-24">
      <div className="max-w-[800px] mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#1a1a1a]/50 mb-10">
            <Link to="/" className="hover:text-[#c5a059] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#1a1a1a]">{title}</span>
          </nav>

          {/* Title */}
          <h1 className="text-3xl md:text-5xl font-serif font-light text-[#1a1a1a] uppercase tracking-[0.2em] mb-16">
            {title}
          </h1>

          {/* Content Wrapper */}
          <div className="prose prose-sm md:prose-base prose-headings:font-serif prose-headings:font-light prose-headings:tracking-widest prose-headings:uppercase prose-p:text-[#1a1a1a]/70 prose-p:leading-relaxed prose-a:text-[#c5a059] hover:prose-a:text-[#1a1a1a] prose-a:transition-colors max-w-none text-[#1a1a1a]/80 font-light">
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
