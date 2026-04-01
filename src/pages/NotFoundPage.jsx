import { Link } from 'react-router-dom';
import { ArrowRight, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="relative min-h-screen bg-[#f7f5f2] flex flex-col items-center justify-center overflow-hidden px-6">

      {/* ── Decorative rings (CSS animation, no JS deps) ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
      >
        {/* Outer ring — slow clockwise */}
        <div
          className="w-[600px] h-[600px] rounded-full border border-gray-200/60"
          style={{ animation: 'pg-spin-slow 28s linear infinite' }}
        />
        {/* Mid ring — counter-clockwise */}
        <div
          className="absolute w-[420px] h-[420px] rounded-full border border-gray-300/40"
          style={{ animation: 'pg-spin-slow 18s linear infinite reverse' }}
        />
        {/* Inner ring — clockwise, partial */}
        <div
          className="absolute w-[260px] h-[260px] rounded-full border border-dashed border-gray-300/50"
          style={{ animation: 'pg-spin-slow 12s linear infinite' }}
        />
      </div>

      {/* ── 404 display number ── */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="text-[9px] sm:text-[10px] font-semibold tracking-[0.4em] uppercase text-gray-400 mb-6">
          Error
        </p>

        <div
          className="font-serif font-light text-[120px] sm:text-[180px] lg:text-[220px] leading-none text-gray-900 tracking-[-0.04em]"
          style={{ letterSpacing: '-0.02em' }}
          aria-label="404"
        >
          404
        </div>

        {/* Thin rule */}
        <div className="w-12 h-px bg-gray-300 my-8" />

        {/* Tagline */}
        <h1 className="font-serif text-xl sm:text-2xl font-light text-gray-600 tracking-wide max-w-sm leading-relaxed">
          The page you were looking for has stepped out.
        </h1>

        <p className="mt-4 text-sm text-gray-400 tracking-wide max-w-xs">
          It may have been moved, renamed, or is temporarily unavailable.
        </p>

        {/* CTAs */}
        <div className="mt-12 flex flex-col sm:flex-row items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-3 bg-black text-white text-[11px] uppercase tracking-[0.25em] px-8 py-4 hover:bg-gray-900 transition-colors group"
          >
            <Home className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            Return Home
          </Link>

          <Link
            to="/category/pretty-bags"
            className="flex items-center gap-3 border border-gray-300 text-[11px] uppercase tracking-[0.25em] px-8 py-4 text-gray-700 hover:border-black hover:text-black transition-colors group"
          >
            Browse Collections
            <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
          </Link>
        </div>

        {/* Brand signature */}
        <p className="mt-16 text-[10px] tracking-[0.3em] uppercase text-gray-300 font-light">
          Pretty Gal · always &amp; forever
        </p>
      </div>
    </div>
  );
}
