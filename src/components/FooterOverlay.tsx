import React, { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';

export const FooterOverlay: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <footer
      id="footer"
      className="relative min-h-[100vh] w-full flex flex-col justify-end px-5 sm:px-8 md:px-12 pt-40 pb-8 text-[#3B2418]"
    >
      {/* Newsletter + Socials */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#3B2418]/15">
        <div className="md:col-span-6">
          <span className="font-mono-label text-[10px] opacity-55 block mb-3">
            DISPATCHES FROM JJ
          </span>
          <p className="font-display font-bold text-2xl sm:text-3xl tracking-tight mb-5 max-w-sm">
            First access to new shades and studio drops.
          </p>

          <form onSubmit={handleSubmit} className="flex items-center max-w-sm border-b border-[#3B2418]/35 pb-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full bg-transparent text-sm placeholder:text-[#3B2418]/40 focus:outline-none"
            />
            <button
              type="submit"
              data-cursor="hover"
              className="font-mono-label text-[10px] flex items-center gap-1 shrink-0 hover:opacity-65 transition-opacity"
            >
              {submitted ? (
                <>
                  <Check className="w-3.5 h-3.5" /> JOINED
                </>
              ) : (
                <>
                  JOIN <ArrowUpRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="md:col-span-3 flex flex-col gap-2">
          <span className="font-mono-label text-[10px] opacity-55 mb-2">COLLECTION</span>
          {[
            { label: 'lips', href: '#lipstick' },
            { label: 'eyes', href: '#eyeshadow' },
            { label: 'skin', href: '#skincare' },
            { label: 'shop all', href: '#collection-grid' },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              data-cursor="hover"
              className="text-sm lowercase hover:opacity-60 transition-opacity w-fit"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="md:col-span-3 flex flex-col gap-2">
          <span className="font-mono-label text-[10px] opacity-55 mb-2">SOCIAL &amp; LEGAL</span>
          {['Instagram', 'TikTok', 'Privacy Policy', 'Terms of Sale'].map((l) => (
            <a
              key={l}
              href="#footer"
              data-cursor="hover"
              className="text-sm lowercase hover:opacity-60 transition-opacity w-fit"
            >
              {l}
            </a>
          ))}
        </div>
      </div>

      {/* Giant returning "JJ" wordmark */}
      <div className="w-full overflow-hidden pt-6">
        <div className="font-display font-black text-[30vw] sm:text-[28vw] leading-[0.8] tracking-[-0.06em] text-center select-none">
          JJ
        </div>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-2 pt-4 font-mono-label text-[9px] opacity-50">
          <span>© 2026 JJ COSMETICS. ALL RIGHTS RESERVED.</span>
          <span>FORMULATED IN PARIS & SEOUL</span>
        </div>
      </div>
    </footer>
  );
};
