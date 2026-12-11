import React, { useEffect, useState } from 'react';

interface NavbarProps {
  onExperienceClick: () => void;
}

const NAV_LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Technology', href: '#technology' },
  { label: 'Noise Cancelling', href: '#noise-cancelling' },
  { label: 'Specs', href: '#specs' },
  { label: 'Buy', href: '#buy' },
];

export const Navbar: React.FC<NavbarProps> = ({ onExperienceClick }) => {
  const [scrollY, setScrollY] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      setScrollY(window.scrollY);
      rafId = 0;
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Starts nearly invisible at scrollY=0, gently fades in after a small scroll (~40-100px)
  const scrollReveal = Math.min(1, Math.max(0, (scrollY - 24) / 76));
  const navOpacity = hovered ? 1 : 0.1 + scrollReveal * 0.9;
  const isGlassActive = scrollReveal > 0.15 || hovered;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href === '#overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ opacity: navOpacity }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${
        isGlassActive
          ? 'bg-[#0A0A0C]/75 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_12px_40px_-16px_rgba(0,0,0,0.85)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-[54px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
        {/* Left: Product Title */}
        <a
          href="#overview"
          onClick={(e) => handleLinkClick(e, '#overview')}
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white/90 transition-colors hover:text-white"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#0050FF] to-[#00D6FF] shadow-[0_0_10px_#00D6FF]" />
          <span className="tracking-[-0.02em]">WH&#8209;1000XM6</span>
        </a>

        {/* Center: Minimal Editorial Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 lg:gap-9">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="relative py-1 text-[12px] font-medium tracking-[0.01em] text-white/60 transition-colors duration-300 hover:text-white/95"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Gradient CTA */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExperienceClick}
            className="cta-gradient-border cursor-pointer rounded-full px-4 py-1.5 text-[12px] font-medium tracking-tight text-white/95"
          >
            Experience WH&#8209;1000XM6
          </button>
        </div>
      </div>
    </header>
  );
};
