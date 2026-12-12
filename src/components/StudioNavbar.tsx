import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { STUDIO_INFO } from '../data/studio';

interface StudioNavbarProps {
  currentPath: string;
  onNavigate: (path: string, sectionId?: string) => void;
}

export const StudioNavbar: React.FC<StudioNavbarProps> = ({
  currentPath,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Packages', sectionId: 'packages', path: '/' },
    { label: 'Lookbook', sectionId: 'lookbook', path: '/' },
    { label: 'Date Selector', sectionId: 'date-selector', path: '/' },
    { label: 'Booking', sectionId: 'booking', path: '/' },
    { label: 'Admin', sectionId: undefined, path: '/admin' },
  ];

  const handleLinkClick = (path: string, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(path, sectionId);
  };

  return (
    <header className="fixed top-3 md:top-4 inset-x-3 md:inset-x-6 z-40 pointer-events-none">
      <div className="max-w-6xl mx-auto pointer-events-auto">
        <div className="backdrop-blur-md bg-white/85 border border-[#C8A97E]/40 rounded-full px-5 md:px-7 py-2.5 shadow-[0_10px_30px_rgba(59,13,36,0.08)] flex items-center justify-between gap-6 md:gap-8">
          {/* Zone 1: Full Brand Lockup */}
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'hero')}
            className="text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg px-1 cursor-pointer"
          >
            <span className="block font-serif text-base sm:text-lg md:text-xl font-semibold tracking-[0.08em] text-[#3B0D24] leading-tight whitespace-nowrap">
              {STUDIO_INFO.brandName}
            </span>
            <span className="block text-[9px] sm:text-[10px] font-medium tracking-[0.18em] text-[#8B6B3F] leading-tight whitespace-nowrap mt-0.5">
              {STUDIO_INFO.brandSubline}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4A2738]"
          >
            {navLinks.map((item) => {
              const isAdminActive = item.path === '/admin' && currentPath === '/admin';
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLinkClick(item.path, item.sectionId)}
                  className={`whitespace-nowrap shrink-0 relative py-1 transition-colors duration-200 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-[#D4AF37] after:transition-all after:duration-200 ${
                    isAdminActive
                      ? 'text-[#3B0D24] font-semibold after:w-full'
                      : 'hover:text-[#3B0D24] after:w-0 hover:after:w-full'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                currentPath === '/admin'
                  ? handleLinkClick('/', 'hero')
                  : handleLinkClick('/', 'booking')
              }
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#3B0D24] text-[#FBF7F2] text-xs md:text-sm font-medium tracking-wide hover:bg-[#541434] transition-colors duration-200 whitespace-nowrap shrink-0 shadow-[0_4px_14px_rgba(59,13,36,0.22)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              {currentPath === '/admin' ? 'Studio Site' : 'Check Date'}
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#3B0D24] hover:bg-[#3B0D24]/8 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Dropdown */}
        {mobileOpen && (
          <div className="lg:hidden mt-2 backdrop-blur-md bg-[#FFFDF9]/95 border border-[#C8A97E]/40 rounded-3xl p-4 shadow-xl">
            <div className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLinkClick(item.path, item.sectionId)}
                  className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-[#3B0D24] hover:bg-[#F9ECEC] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleLinkClick('/', 'booking')}
                className="mt-2 w-full py-3 px-4 rounded-full bg-[#3B0D24] text-[#FBF7F2] text-sm font-medium text-center hover:bg-[#541434] transition-colors cursor-pointer"
              >
                Check Wedding Date Availability
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
