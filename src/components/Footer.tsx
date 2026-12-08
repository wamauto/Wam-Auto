import React from 'react';
import { PageView } from '../types';
import { WamAutoLogo } from './WamAutoLogo';
import { SocialLinks } from './SocialLinks';
import { COMPANY_INFO } from '../data/servicesData';
import { CITY_PAGES } from '../data/cityPagesData';
import { pageToPath } from '../utils/seoManager';
import { Phone, Mail, MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleLinkClick = (e: React.MouseEvent, page: PageView) => {
    e.preventDefault();
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-neutral-950 border-t border-neutral-800/80 pt-16 pb-12 text-neutral-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 lg:gap-8 pb-12 border-b border-neutral-800/60">
          {/* Col 1: Brand & Presentation */}
          <div className="lg:col-span-2 space-y-4">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, 'home')}
              className="cursor-pointer inline-block"
            >
              <WamAutoLogo size={48} showText={true} />
            </a>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Entreprise de diagnostic électronique, entretien et toute mécanique automobile à domicile dans le Nord et les Hauts-de-France, complétée par la vente d’outillage tous domaines. Intervention sur véhicules thermiques, hybrides et 100% électriques.
            </p>
            <div className="pt-1">
              <span className="text-xs uppercase tracking-wider font-semibold text-neutral-300 block mb-2">
                Suivez-nous sur les réseaux
              </span>
              <SocialLinks variant="minimal" />
            </div>
          </div>

          {/* Col 2: Navigation rapide */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-bold text-neutral-200">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={pageToPath('home')}
                  onClick={(e) => handleLinkClick(e, 'home')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer inline-block"
                >
                  Accueil
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('services')}
                  onClick={(e) => handleLinkClick(e, 'services')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer inline-block"
                >
                  Diagnostics Électroniques
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('entretien')}
                  onClick={(e) => handleLinkClick(e, 'entretien')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer inline-block"
                >
                  Mécanique à domicile
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('outillage')}
                  onClick={(e) => handleLinkClick(e, 'outillage')}
                  className="hover:text-amber-400 transition-colors text-left text-amber-400/90 font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Outillage</span>
                  <span className="text-[9px] bg-amber-400 text-neutral-950 font-bold px-1 rounded">Nouveau</span>
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('pieces')}
                  onClick={(e) => handleLinkClick(e, 'pieces')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer inline-block"
                >
                  Pièces auto par plaque
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('about')}
                  onClick={(e) => handleLinkClick(e, 'about')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer inline-block"
                >
                  À propos du technicien
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('contact')}
                  onClick={(e) => handleLinkClick(e, 'contact')}
                  className="hover:text-amber-400 transition-colors text-left inline-block"
                >
                  Contact &amp; Réservation
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('cgu')}
                  onClick={(e) => handleLinkClick(e, 'cgu')}
                  className="hover:text-amber-400 transition-colors text-left text-xs text-neutral-400 cursor-pointer inline-block"
                >
                  Mentions Légales &amp; CGU
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('cgv')}
                  onClick={(e) => handleLinkClick(e, 'cgv')}
                  className="hover:text-amber-400 transition-colors text-left text-xs text-neutral-400 cursor-pointer inline-block"
                >
                  Conditions Générales de Vente (CGV)
                </a>
              </li>
              <li>
                <a
                  href={pageToPath('rgpd')}
                  onClick={(e) => handleLinkClick(e, 'rgpd')}
                  className="hover:text-amber-400 transition-colors text-left text-xs text-neutral-400 inline-block"
                >
                  Politique de Confidentialité (RGPD)
                </a>
              </li>
              <li>
                <a
                  href="https://www.cm2c.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition-colors text-left text-xs text-neutral-400 inline-block"
                >
                  Médiation de la consommation : CM2C
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Villes d'intervention MEL (Maillage interne) */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-bold text-neutral-200">
              Mécanicien à domicile
            </h4>
            <ul className="space-y-2 text-sm">
              {CITY_PAGES.map((city) => (
                <li key={city.id}>
                  <a
                    href={city.slug}
                    onClick={(e) => handleLinkClick(e, city.id)}
                    className="hover:text-amber-400 transition-colors text-left inline-block"
                  >
                    Mécanicien {city.cityName}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Tarifs & Prestations */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-bold text-neutral-200">
              Formules Claires
            </h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center justify-between pr-2">
                <span>Diagnostic Express</span>
                <span className="font-mono font-semibold text-amber-400">35€</span>
              </li>
              <li className="flex items-center justify-between pr-2">
                <span>Diagnostic Complet</span>
                <span className="font-mono font-semibold text-amber-400">50€</span>
              </li>
              <li className="flex items-center justify-between pr-2">
                <span>Diagnostic Premium</span>
                <span className="font-mono font-semibold text-amber-400">80€</span>
              </li>
              <li className="flex items-center justify-between pr-2 border-t border-neutral-800/80 pt-2 text-amber-300">
                <span>Entretien Complet</span>
                <span className="font-mono font-semibold text-amber-400">dès 90€</span>
              </li>
              <li className="flex items-center justify-between pr-2 text-xs text-neutral-400">
                <span>Vidange huile + filtre</span>
                <span className="font-mono font-semibold text-neutral-300">30€</span>
              </li>
              <li className="pt-2 text-xs text-neutral-300">
                <span className="text-emerald-400 font-medium">Déplacement offert</span> sur la métropole lilloise
              </li>
            </ul>
          </div>

          {/* Col 5: Contact direct */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-bold text-neutral-200">
              Coordonnées
            </h4>
            <div className="space-y-2.5 text-sm">
              <a
                href={`tel:${COMPANY_INFO.phone}`}
                className="flex items-center gap-2.5 hover:text-white transition-colors group"
              >
                <div className="w-7 h-7 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <span className="tabular-nums font-mono text-neutral-200">{COMPANY_INFO.phoneFormatted}</span>
              </a>

              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="flex items-center gap-2.5 hover:text-white transition-colors group"
              >
                <div className="w-7 h-7 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <span className="text-neutral-200 text-xs truncate">{COMPANY_INFO.email}</span>
              </a>

              <div className="flex items-start gap-2.5 pt-1">
                <div className="w-7 h-7 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <div className="text-xs text-neutral-400">
                  <span className="text-neutral-200 font-medium block">Intervention à domicile</span>
                  Métropole Lilloise &amp; Hauts-de-France (Nord 59)
                  <span className="text-neutral-300 block mt-1">Siège : {COMPANY_INFO.address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} WAM Auto. Tous droits réservés.</span>
            <span aria-hidden="true">·</span>
            <span>Micro-entreprise</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-neutral-300">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Pas de connexion = pas facturé</span>
            </span>
            <span aria-hidden="true" className="text-neutral-700 hidden sm:inline">·</span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Technicien qualifié &amp; valise multimarque pro</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
