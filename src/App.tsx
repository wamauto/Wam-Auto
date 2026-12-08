/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { PageView, ServiceTierId, ToolCartItem } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { AboutView } from './views/AboutView';
import { ServicesView } from './views/ServicesView';
import { EntretienView } from './views/EntretienView';
import { OutillageView, OutillageSortOption } from './views/OutillageView';
import { ContactView } from './views/ContactView';
import { PiecesView } from './views/PiecesView';
import { RgpdView } from './views/RgpdView';
import { CguView } from './views/CguView';
import { CgvView } from './views/CgvView';
import { OrderConfirmationView } from './views/OrderConfirmationView';
import { NotFoundView } from './views/NotFoundView';
import { CityMechanicView } from './views/CityMechanicView';
import { CookieBanner } from './components/CookieBanner';
import { FestiveSnowOverlay, FestiveGarlandBar } from './components/FestiveDecor';
import { COMPANY_INFO } from './data/servicesData';
import { PDF_NOEL_PACKS } from './data/pdfPacksData';
import { TOOLS_CATALOG } from './data/toolsData';
import { CITY_PAGES_BY_ID } from './data/cityPagesData';
import { trackEvent } from './utils/analytics';
import {
  isCityPage,
  pageToPath,
  parseRoute,
  updateSeoHead,
} from './utils/seoManager';
import { Phone, CalendarCheck, Gift, ArrowRight, TreePine } from 'lucide-react';

export default function App() {
  const initialRoute = useMemo(
    () => parseRoute(typeof window !== 'undefined' ? window.location.pathname : '/', TOOLS_CATALOG),
    []
  );

  const [currentPage, setCurrentPage] = useState<PageView>(initialRoute.page);
  const [selectedProductSlug, setSelectedProductSlug] = useState<string | null>(
    initialRoute.productSlug
  );
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceTierId>('complet');
  const [selectedMotorType, setSelectedMotorType] = useState<'thermique' | 'hybride' | 'electrique'>('thermique');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('09:00');
  const [selectedMaintenanceItems, setSelectedMaintenanceItems] = useState<string[]>([]);
  const [customRequestNote, setCustomRequestNote] = useState<string>('');
  const [cart, setCart] = useState<ToolCartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem('wam_auto_tool_cart_v1');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (entry): entry is ToolCartItem =>
          Boolean(
            entry &&
              entry.product &&
              typeof entry.product.id === 'string' &&
              typeof entry.product.price === 'number' &&
              typeof entry.quantity === 'number' &&
              entry.quantity > 0
          )
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('wam_auto_tool_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const [cartOpen, setCartOpen] = useState(false);
  const [outillageScrollTarget, setOutillageScrollTarget] = useState<string | null>(null);
  const [outillageSortTarget, setOutillageSortTarget] = useState<OutillageSortOption | null>(null);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const activeRouteProduct = useMemo(() => {
    if (currentPage !== 'outillage' || !selectedProductSlug) return null;
    return TOOLS_CATALOG.find((p) => p.id === selectedProductSlug) || null;
  }, [currentPage, selectedProductSlug]);

  const syncHistoryPath = useCallback((page: PageView, productSlug?: string | null) => {
    if (typeof window === 'undefined' || page === '404') return;
    const nextPath = pageToPath(page, productSlug);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ page, productSlug: productSlug || null }, '', nextPath);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoute(window.location.pathname, TOOLS_CATALOG);
      setCurrentPage(parsed.page);
      setSelectedProductSlug(parsed.productSlug);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    updateSeoHead(currentPage, activeRouteProduct);
    trackEvent('page_view', {
      page: currentPage,
      productSlug: activeRouteProduct?.id || '',
    });
  }, [currentPage, activeRouteProduct]);

  const handleSelectService = (
    serviceId: ServiceTierId,
    motorType: 'thermique' | 'hybride' | 'electrique' = 'thermique',
    city: string = ''
  ) => {
    setSelectedServiceId(serviceId);
    setSelectedMotorType(motorType);
    if (city) setSelectedCity(city);
  };

  const handleBookMaintenance = (items: string[], note?: string) => {
    setSelectedMaintenanceItems(items);
    setCustomRequestNote(note || '');
    if (items.some(i => i.includes('Formule Entretien Complet'))) {
      setSelectedServiceId('entretien-complet');
    } else {
      setSelectedServiceId('autre');
    }
  };

  const navigateTo = (page: PageView) => {
    setOutillageScrollTarget(null);
    setSelectedProductSlug(null);
    setCurrentPage(page);
    syncHistoryPath(page, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProductSlug = (slug: string | null) => {
    setSelectedProductSlug(slug);
    setCurrentPage('outillage');
    syncHistoryPath('outillage', slug);
  };

  const navigateToOutillageSection = (sectionId: string) => {
    setOutillageScrollTarget(sectionId);
    setSelectedProductSlug(null);
    setCurrentPage('outillage');
    syncHistoryPath('outillage', null);
  };

  const handleOpenGlobalCart = () => {
    setOutillageScrollTarget(null);
    setSelectedProductSlug(null);
    setCurrentPage('outillage');
    syncHistoryPath('outillage', null);
    setCartOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070709] text-neutral-100 selection:bg-amber-400 selection:text-neutral-950 font-sans relative">
      <FestiveSnowOverlay />
      {/* Top Banner Notice — GTA 6 Offert + Offres de Noël & Livraison Point Relais Offerte dès 150 €* */}
      <div className="bg-gradient-to-r from-[#1a0b0e] via-[#131815] to-[#1a0b0e] border-b border-amber-400/35 text-[11px] text-neutral-100 py-2 px-4 text-center relative z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-x-2.5 gap-y-1 flex-wrap">
          <button
            type="button"
            onClick={() => {
              trackEvent('gta_promo_cta_click', { cta: 'top_banner', location: 'header' });
              navigateToOutillageSection('gta6-offert');
            }}
            className="gta-top-badge-pulse inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#ff2fb3] to-[#4c1d95] border border-[#ff6ec7]/80 hover:brightness-110 text-white font-extrabold text-[11px] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>🎮 GTA 6 OFFERT avec les Packs Night Garage</span>
          </button>
          <span aria-hidden="true" className="text-neutral-600 hidden sm:inline">·</span>
          <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
            <TreePine className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <Gift className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span>Spécial Noël WAM Auto : {PDF_NOEL_PACKS.length} Packs jusqu’à -69 € &amp; -5 % dès 300 €</span>
          </span>
          <span aria-hidden="true" className="text-neutral-600 hidden sm:inline">·</span>
          <span className="text-emerald-400 font-bold">
            Livraison Point Relais offerte dès 150 €* d’achat
          </span>
          <span aria-hidden="true" className="text-neutral-600 hidden md:inline">·</span>
          <span className="text-neutral-300 hidden md:inline">
            Cartes cadeaux virtuelles 25 / 50 / 100 €
          </span>
          <button
            type="button"
            onClick={() => navigateToOutillageSection('offres-noel')}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Profiter des offres de Noël</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Primary Top Navigation adhering to 3-Zone Contract */}
      <Header
        currentPage={currentPage}
        onNavigate={navigateTo}
        cartCount={totalCartItems}
        onOpenCart={handleOpenGlobalCart}
      />
      <FestiveGarlandBar className="bg-neutral-950/90 border-b border-emerald-500/15 relative z-30" />

      {/* Active Page View */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomeView
            onNavigate={navigateTo}
            onSelectService={handleSelectService}
            onOpenChristmasOffers={() => navigateToOutillageSection('offres-noel')}
            onSelectGtaPack={(packId: string) => {
              handleSelectProductSlug(packId);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onViewPacksContent={() => {
              navigateToOutillageSection('packs-lots');
            }}
          />
        )}

        {currentPage === 'about' && (
          <AboutView onNavigate={navigateTo} />
        )}

        {currentPage === 'services' && (
          <ServicesView
            onNavigate={navigateTo}
            onSelectService={(sId) => handleSelectService(sId)}
          />
        )}

        {currentPage === 'entretien' && (
          <EntretienView
            onNavigate={navigateTo}
            onBookMaintenance={handleBookMaintenance}
          />
        )}

        {currentPage === 'outillage' && (
          <OutillageView
            onNavigate={navigateTo}
            cart={cart}
            setCart={setCart}
            cartOpen={cartOpen}
            setCartOpen={setCartOpen}
            initialScrollTarget={outillageScrollTarget}
            onClearScrollTarget={() => setOutillageScrollTarget(null)}
            initialSortBy={outillageSortTarget}
            onClearInitialSortBy={() => setOutillageSortTarget(null)}
            selectedProductSlug={selectedProductSlug}
            onSelectProductSlug={handleSelectProductSlug}
          />
        )}

        {currentPage === 'pieces' && (
          <PiecesView onNavigate={navigateTo} />
        )}

        {isCityPage(currentPage) && (
          <CityMechanicView
            city={CITY_PAGES_BY_ID[currentPage]}
            onNavigate={navigateTo}
            onBookInCity={(cityLabel) => setSelectedCity(cityLabel)}
          />
        )}

        {currentPage === 'contact' && (
          <ContactView
            initialServiceId={selectedServiceId}
            initialMotorType={selectedMotorType}
            initialCity={selectedCity}
            initialDate={selectedDate}
            initialTimeSlot={selectedTimeSlot}
            initialMaintenanceItems={selectedMaintenanceItems}
            initialCustomRequest={customRequestNote}
          />
        )}

        {currentPage === 'rgpd' && (
          <RgpdView onNavigate={navigateTo} />
        )}

        {currentPage === 'cgu' && (
          <CguView onNavigate={navigateTo} />
        )}

        {currentPage === 'cgv' && (
          <CgvView onNavigate={navigateTo} />
        )}

        {currentPage === 'commande-confirmee' && (
          <OrderConfirmationView
            onNavigate={navigateTo}
            onClearCart={handleClearCart}
          />
        )}

        {currentPage === '404' && (
          <NotFoundView onNavigate={navigateTo} />
        )}
      </main>

      {/* Modern Quiet Footer */}
      <Footer onNavigate={navigateTo} />

      {/* Privacy-Friendly Cookie Consent Banner */}
      <CookieBanner onNavigate={navigateTo} />

      {/* Floating mobile quick CTA bar (Strictly under 15% mobile viewport height) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/95 backdrop-blur-md border-t border-neutral-800 p-2.5 flex items-center gap-2 shadow-2xl">
        <a
          href={`tel:${COMPANY_INFO.phone}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100 text-xs font-semibold active:scale-98 transition-all"
        >
          <Phone className="w-3.5 h-3.5 text-amber-400" />
          <span>Appeler</span>
        </a>
        <button
          onClick={() => navigateTo('contact')}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-400 text-neutral-950 text-xs font-bold active:scale-98 transition-all shadow-md shadow-amber-500/20"
        >
          <CalendarCheck className="w-3.5 h-3.5 text-neutral-950" />
          <span>Prendre RDV</span>
        </button>
      </div>
    </div>
  );
}
