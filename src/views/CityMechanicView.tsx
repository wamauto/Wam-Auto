import React from 'react';
import { PageView } from '../types';
import { CITY_PAGES, CityPageConfig } from '../data/cityPagesData';
import { MAINTENANCE_SERVICES, MAINTENANCE_NOTICE } from '../data/maintenanceData';
import { COMPANY_INFO } from '../data/servicesData';
import { pageToPath } from '../utils/seoManager';
import {
  Phone,
  CalendarCheck,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Wrench,
  ArrowRight,
  Cpu,
  ShoppingBag,
} from 'lucide-react';

interface CityMechanicViewProps {
  city: CityPageConfig;
  onNavigate: (page: PageView) => void;
  onBookInCity: (cityLabel: string) => void;
}

export const CityMechanicView: React.FC<CityMechanicViewProps> = ({
  city,
  onNavigate,
  onBookInCity,
}) => {
  const handleBookClick = () => {
    onBookInCity(city.bookingCityValue);
    onNavigate('contact');
  };

  const handleLinkClick = (e: React.MouseEvent, page: PageView) => {
    e.preventDefault();
    onNavigate(page);
  };

  return (
    <div className="space-y-16 md:space-y-20 pb-24 pt-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* 1. City Hero */}
      <section className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 p-6 sm:p-10 lg:p-12 shadow-2xl space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-bold">
          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{city.heroBadge}</span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight">
          {city.h1}
        </h1>

        <div className="space-y-4 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-4xl">
          {city.introParagraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <p className="text-xs text-emerald-400 font-medium flex items-start gap-2 pt-1">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{city.neighborhoodsNote}</span>
        </p>

        {/* Key Trust Badges */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Déplacement offert à {city.cityName} &amp; sur la MEL</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Disponible 7j/7 sur rendez-vous</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Pas de connexion = pas facturé (diagnostic)</span>
          </span>
        </div>

        {/* Primary Action CTAs */}
        <div className="flex flex-wrap items-center gap-3.5 pt-2">
          <button
            type="button"
            onClick={handleBookClick}
            className="py-3.5 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Prendre RDV à {city.cityName}</span>
          </button>

          <a
            href={`tel:${COMPANY_INFO.phone}`}
            className="py-3.5 px-6 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white font-bold text-xs sm:text-sm transition-colors flex items-center gap-2"
          >
            <Phone className="w-4 h-4 text-amber-400" />
            <span>Appeler le {COMPANY_INFO.phoneFormatted}</span>
          </a>
        </div>
      </section>

      {/* 2. Mechanical Pricing Grid (reusing MAINTENANCE_SERVICES exact prices) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-800 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
              Tarifs transparents à {city.cityName}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              Grille tarifaire mécanique &amp; entretien à domicile
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400">
              {MAINTENANCE_NOTICE.laborOnlyNotice} {MAINTENANCE_NOTICE.freeTravelNote}
            </p>
          </div>
          <a
            href={pageToPath('entretien')}
            onClick={(e) => handleLinkClick(e, 'entretien')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0"
          >
            <span>Simulateur d’entretien complet</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MAINTENANCE_SERVICES.map((service) => (
            <div
              key={service.id}
              className="rounded-2xl p-5 border border-neutral-800 bg-neutral-900/60 hover:border-amber-400/40 transition-colors flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                    {service.categoryLabel}
                  </span>
                  {service.badge && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/30 text-amber-400 text-[10px] font-bold">
                      {service.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-base text-white">
                  {service.name}
                  {service.hasAsterisk && <span className="text-amber-400 ml-1">*</span>}
                </h3>
                {service.description && (
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {service.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between">
                <div>
                  <span className="font-display font-black text-xl text-amber-400 tabular-nums">
                    {typeof service.price === 'number' ? `${service.price} €` : 'Sur devis'}
                  </span>
                  {service.unit && (
                    <span className="text-[10px] text-neutral-400 block">{service.unit}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleBookClick}
                  className="text-xs font-semibold text-neutral-200 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Réserver à {city.cityName} →
                </button>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          {MAINTENANCE_NOTICE.asteriskExplanation}
        </p>
      </section>

      {/* 3. Internal Linking to Core Services & Other MEL Cities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-3xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-white">
            Nos autres services à {city.cityName}
          </h2>
          <div className="space-y-2.5 text-sm">
            <a
              href={pageToPath('entretien')}
              onClick={(e) => handleLinkClick(e, 'entretien')}
              className="flex items-center justify-between p-3 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-amber-400/50 text-neutral-200 hover:text-white transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Wrench className="w-4 h-4 text-amber-400" />
                <span>Mécanique à domicile &amp; simulateur de révision</span>
              </span>
              <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
            </a>
            <a
              href={pageToPath('services')}
              onClick={(e) => handleLinkClick(e, 'services')}
              className="flex items-center justify-between p-3 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-amber-400/50 text-neutral-200 hover:text-white transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Cpu className="w-4 h-4 text-amber-400" />
                <span>Diagnostic auto à domicile (Express, Complet, Pré-achat)</span>
              </span>
              <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
            </a>
            <a
              href={pageToPath('outillage')}
              onClick={(e) => handleLinkClick(e, 'outillage')}
              className="flex items-center justify-between p-3 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-amber-400/50 text-neutral-200 hover:text-white transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-amber-400" />
                <span>Vente d’outillage professionnel (livraison ou retrait MEL)</span>
              </span>
              <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-white">
            Mécanicien à domicile dans les villes voisines (MEL)
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            Retrouvez également nos interventions sans frais de déplacement dans les principales communes de la Métropole Européenne de Lille :
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CITY_PAGES.map((otherCity) => {
              const isCurrent = otherCity.id === city.id;
              return (
                <a
                  key={otherCity.id}
                  href={otherCity.slug}
                  onClick={(e) => handleLinkClick(e, otherCity.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs sm:text-sm transition-colors ${
                    isCurrent
                      ? 'bg-amber-400/10 border-amber-400 text-amber-300 font-bold'
                      : 'bg-neutral-950 border-neutral-800 hover:border-amber-400/50 text-neutral-200 hover:text-white'
                  }`}
                >
                  <span>
                    Mécanicien à domicile {otherCity.cityName} ({otherCity.postalCode})
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
