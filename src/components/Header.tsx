import React, { useState, useRef, useEffect } from 'react';
import { PageView } from '../types';
import { WamAutoLogo } from './WamAutoLogo';
import { COMPANY_INFO } from '../data/servicesData';
import { CITY_PAGES } from '../data/cityPagesData';
import { isCityPage, pageToPath } from '../utils/seoManager';
import { Phone, Menu, X, CalendarCheck, ShoppingCart, ChevronDown, MapPin } from 'lucide-react';

interface HeaderProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [citiesMenuOpen, setCitiesMenuOpen] = useState(false);
  const citiesDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (citiesDropdownRef.current && !citiesDropdownRef.current.contains(event.target as Node)) {
        setCitiesMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLinks: { id: PageView; label: string; badge?: string }[] = [
    { id: 'home', label: 'Accueil' },
    { id: 'services', label: 'Diagnostics' },
    { id: 'entretien', label: 'Mécanique à domicile' },
    { id: 'outillage', label: 'Outillage', badge: 'Nouveau' },
    { id: 'pieces', label: 'Pièces auto', badge: 'Nouveau' },
    { id: 'about', label: 'À propos' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (page: PageView) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setCitiesMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCartClick = () => {
    setMobileMenuOpen(false);
    setCitiesMenuOpen(false);
    onOpenCart();
  };

  const activeCity = isCityPage(currentPage);

  return (
    <header className="sticky top-0 z-50 w-full bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark & Official Emblem */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="cursor-pointer group flex items-center shrink-0"
        >
          <WamAutoLogo size={52} showText={true} />
        </a>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-2 xl:gap-3 text-sm font-medium tracking-normal text-neutral-300"
        >
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={pageToPath(link.id)}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.id);
              }}
              className={`relative py-1 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors hover:text-white cursor-pointer ${
                currentPage === link.id
                  ? 'text-amber-400 font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-amber-400'
                  : 'text-neutral-300'
              }`}
            >
              <span>{link.label}</span>
              {link.badge && (
                <span className="px-1.5 py-0.5 text-[9px] font-black rounded-md bg-amber-400 text-neutral-950 uppercase tracking-tight shadow-sm">
                  {link.badge}
                </span>
              )}
            </a>
          ))}

          {/* Villes MEL Dropdown for Local SEO Linking */}
          <div className="relative" ref={citiesDropdownRef}>
            <button
              type="button"
              onClick={() => setCitiesMenuOpen((prev) => !prev)}
              aria-expanded={citiesMenuOpen}
              className={`relative py-1 flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-white cursor-pointer ${
                activeCity
                  ? 'text-amber-400 font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-amber-400'
                  : 'text-neutral-300'
              }`}
            >
              <span>Villes</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${citiesMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {citiesMenuOpen && (
              <div className="absolute left-0 top-full mt-3 w-64 rounded-2xl bg-neutral-950 border border-neutral-800 shadow-2xl p-2 z-50">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Mécanicien à domicile (MEL)
                </div>
                {CITY_PAGES.map((city) => (
                  <a
                    key={city.id}
                    href={city.slug}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(city.id);
                    }}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                      currentPage === city.id
                        ? 'bg-amber-400/15 text-amber-300 font-semibold'
                        : 'text-neutral-200 hover:bg-neutral-900 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{city.cityName}</span>
                    </span>
                    <span className="font-mono text-[10px] text-neutral-500">
                      {city.postalCode}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Primary Actions (Cart + Phone + Book CTA) */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleOpenCartClick}
            aria-label="Ouvrir mon panier"
            className="relative flex items-center gap-1.5 text-xs font-semibold text-neutral-200 hover:text-white transition-colors py-2 px-3 rounded-lg border border-neutral-800 hover:border-amber-400/60 bg-neutral-900/70 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Mon panier</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
                cartCount > 0
                  ? 'bg-amber-400 text-neutral-950'
                  : 'bg-neutral-800 text-neutral-300'
              }`}
            >
              {cartCount}
            </span>
          </button>

          <a
            href={`tel:${COMPANY_INFO.phone}`}
            className="flex items-center gap-2 text-xs font-semibold text-neutral-300 hover:text-white transition-colors py-2 px-3 rounded-lg border border-neutral-800 hover:border-neutral-700 bg-neutral-900/60 whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="tabular-nums">{COMPANY_INFO.phoneFormatted}</span>
          </a>

          <button
            onClick={() => handleNavClick('contact')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-neutral-950 bg-amber-400 hover:bg-amber-300 active:scale-98 transition-all rounded-lg shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-neutral-950" />
            <span>Prendre RDV</span>
          </button>
        </div>

        {/* Mobile / Tablet Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={handleOpenCartClick}
            aria-label="Mon panier"
            className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-neutral-900 text-neutral-100 border border-neutral-800 hover:border-amber-400/60 text-xs font-semibold cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Mon panier</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
                cartCount > 0
                  ? 'bg-amber-400 text-neutral-950'
                  : 'bg-neutral-800 text-neutral-300'
              }`}
            >
              {cartCount}
            </span>
          </button>

          <a
            href={`tel:${COMPANY_INFO.phone}`}
            className="p-2 rounded-lg bg-neutral-900 text-amber-400 border border-neutral-800"
            aria-label="Appeler WAM Auto"
          >
            <Phone className="w-4 h-4" />
          </a>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-neutral-900 text-neutral-200 border border-neutral-800 cursor-pointer"
            aria-label="Ouvrir le menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-neutral-800 bg-neutral-950 px-5 pt-3 pb-6 space-y-4">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={pageToPath(link.id)}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.id);
                }}
                className={`text-left py-2.5 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${
                  currentPage === link.id
                    ? 'bg-amber-400/10 text-amber-400 font-semibold'
                    : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span className="px-2 py-0.5 text-[9px] font-black rounded bg-amber-400 text-neutral-950 uppercase tracking-tight">
                    {link.badge}
                  </span>
                )}
              </a>
            ))}
          </div>

          <div className="pt-2 border-t border-neutral-900 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block px-1">
              Mécanicien à domicile (MEL)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {CITY_PAGES.map((city) => (
                <a
                  key={city.id}
                  href={city.slug}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(city.id);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                    currentPage === city.id
                      ? 'bg-amber-400/10 border-amber-400/40 text-amber-300 font-semibold'
                      : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:text-white'
                  }`}
                >
                  {city.cityName} ({city.postalCode})
                </a>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-900 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleOpenCartClick}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-neutral-900 border border-amber-400/40 text-xs font-semibold text-white cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-amber-400" />
              <span>Mon panier outillage ({cartCount})</span>
            </button>
            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-neutral-900 border border-neutral-800 text-xs font-semibold text-white"
            >
              <Phone className="w-4 h-4 text-amber-400" />
              <span>Appeler {COMPANY_INFO.phoneFormatted}</span>
            </a>
            <button
              onClick={() => handleNavClick('contact')}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-xs font-bold text-neutral-950"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Prendre RDV (Diagnostic ou Révision)</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
