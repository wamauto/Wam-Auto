import React, { useState } from 'react';
import { PageView } from '../types';
import { COMPANY_INFO } from '../data/servicesData';
import { PartRequestSection, formatPlate } from '../components/PartRequestSection';
import { ArrowRight, Bike, Boxes, Car, CheckCircle2, ClipboardCheck, Clock, Cog, Cpu, MessageSquare, Phone, Recycle, Search, Settings, Wrench } from 'lucide-react';

interface PiecesViewProps {
  onNavigate: (page: PageView) => void;
}

const STEPS = [
  {
    icon: Car,
    title: '1. Votre plaque + la pièce',
    text: 'Indiquez votre immatriculation et la pièce ou la réparation voulue. Pas besoin de connaître la référence.',
  },
  {
    icon: ClipboardCheck,
    title: '2. Votre devis rapidement',
    text: 'WAM Auto identifie votre véhicule exact et vous envoie le prix et le délai, par email ou SMS.',
  },
  {
    icon: Wrench,
    title: '3. Récupérée ou posée chez vous',
    text: 'Vous récupérez la pièce, ou le technicien la pose à domicile sur la métropole lilloise.',
  },
];

const OFFER = [
  {
    icon: Settings,
    title: 'Mécanique & entretien',
    text: 'Freinage, distribution, embrayage, filtration, allumage, suspension… en neuf d’origine ou équivalent.',
  },
  {
    icon: Recycle,
    title: 'Pièces d’occasion',
    text: 'Pièces contrôlées et garanties issues de véhicules démontés pour réparer à moindre coût.',
  },
  {
    icon: Cog,
    title: 'Moteurs & boîtes de vitesses',
    text: 'Moteurs complets ou nus, boîtes manuelles et automatiques, turbos et ponts.',
  },
  {
    icon: Car,
    title: 'Carrosserie',
    text: 'Pare-chocs, ailes, capots, phares, optiques, rétroviseurs, vitrages et éléments extérieurs.',
  },
  {
    icon: Bike,
    title: 'Pièces moto & scooter',
    text: 'Entretien, consommables, kit chaîne, freinage, carénages et pièces moteur deux-roues.',
  },
  {
    icon: Cpu,
    title: 'Réparation électronique',
    text: 'Réparation de blocs ABS, mécatroniques de boîtes auto, calculateurs et clonage.',
  },
  {
    icon: Boxes,
    title: 'Vente en gros',
    text: 'Tarifs dégressifs et approvisionnement régulier pour garages, pros et flottes de véhicules.',
  },
  {
    icon: Wrench,
    title: 'Pose à domicile',
    text: 'Sur la métropole lilloise, le technicien WAM Auto peut aussi installer la pièce chez vous.',
  },
];

const FAQ = [
  {
    q: 'Je ne connais pas la référence de la pièce, est-ce un problème ?',
    a: 'Non. La plaque suffit dans la plupart des cas : WAM Auto identifie le modèle, le moteur et la version exacte de votre véhicule avant de chercher la référence. En cas de doute, nous vous demandons une photo de la carte grise.',
  },
  {
    q: 'Quelles pièces pouvez-vous fournir ?',
    a: 'Pièces mécaniques et d’entretien auto et moto (freinage, filtration, distribution, embrayage…), carrosserie, moteurs, boîtes de vitesses et pièces électroniques, en neuf ou d’occasion, au détail comme en gros.',
  },
  {
    q: 'Vendez-vous des pièces d’occasion ?',
    a: 'Oui. Selon votre budget et la disponibilité, nous proposons du neuf (origine ou équivalent) ou de l’occasion contrôlée — notamment pour les moteurs, boîtes de vitesses, éléments de carrosserie et calculateurs.',
  },
  {
    q: 'Réparez-vous les calculateurs, blocs ABS et mécatroniques ?',
    a: 'Oui : remise en état de blocs ABS, modules mécatroniques, calculateurs moteur et clonage sur véhicule compatible. Indiquez le défaut ou la référence dans le formulaire pour obtenir un devis.',
  },
  {
    q: 'Le devis est-il payant ?',
    a: 'Non, le devis est gratuit et sans engagement. Vous ne payez que si vous validez la commande.',
  },
  {
    q: 'Pouvez-vous monter la pièce ?',
    a: 'Oui. Choisissez « Pièce + pose à domicile » dans le formulaire : le devis inclura alors la main-d’œuvre, et le technicien intervient chez vous ou sur votre lieu de travail.',
  },
];

export const PiecesView: React.FC<PiecesViewProps> = ({ onNavigate }) => {
  const [heroPlate, setHeroPlate] = useState('');
  const [prefillPlate, setPrefillPlate] = useState<string | null>(null);

  const goToForm = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (heroPlate.trim()) {
      setPrefillPlate(formatPlate(heroPlate.trim()));
    }
    const el = document.getElementById('demande-piece-auto');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-16 sm:space-y-20 pb-16">
      {/* HERO + CALL TO ACTION */}
      <section className="px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
        <div className="max-w-7xl mx-auto relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 p-6 sm:p-12">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-xs font-semibold text-amber-300">
                <Search className="w-3.5 h-3.5" />
                <span>Pièces auto &amp; moto · Neuf &amp; occasion · Réparation électronique</span>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight text-balance">
                Toutes vos pièces <span className="text-amber-400">auto &amp; moto</span>, neuves, d’occasion ou réparées
              </h1>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
                Mécanique, carrosserie, moteurs, boîtes, pièces deux-roues, vente en gros ou réparation de blocs ABS, mécatroniques et clonage de calculateurs. Indiquez votre plaque pour un devis gratuit.
              </p>

              <form onSubmit={goToForm} className="flex flex-col sm:flex-row gap-3 max-w-xl pt-1">
                <div className="flex-1 flex items-stretch rounded-xl overflow-hidden border-2 border-blue-700 bg-white">
                  <span className="flex items-center justify-center px-2.5 bg-blue-700 text-white text-[10px] font-bold leading-none">
                    F
                  </span>
                  <input
                    type="text"
                    aria-label="Votre plaque d’immatriculation"
                    placeholder="AB-123-CD"
                    value={heroPlate}
                    onChange={(e) => setHeroPlate(e.target.value.toUpperCase())}
                    onBlur={() => setHeroPlate((p) => formatPlate(p))}
                    className="flex-1 min-w-0 px-4 py-3.5 text-xl font-mono font-bold tracking-widest text-center text-neutral-950 placeholder-neutral-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-extrabold text-sm shadow-lg shadow-amber-400/20 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Trouver ma pièce</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-neutral-300 pt-1">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Devis gratuit et sans engagement
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Compatibilité vérifiée
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-400" /> Pièces souvent dispo sous 24-48 h
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-6 space-y-4">
                <p className="text-sm font-bold text-white">Plus rapide : écrivez-nous directement</p>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Envoyez votre plaque et la pièce voulue sur WhatsApp, ou appelez le technicien.
                </p>
                <a
                  href={`https://wa.me/33782993591?text=${encodeURIComponent(
                    'Bonjour WAM Auto, je cherche une pièce pour mon véhicule. Plaque : '
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Demander sur WhatsApp</span>
                </a>
                <a
                  href={`tel:${COMPANY_INFO.phone}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-100 font-semibold text-sm transition-colors"
                >
                  <Phone className="w-4 h-4 text-amber-400" />
                  <span className="tabular-nums">{COMPANY_INFO.phoneFormatted}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CE QUE NOUS PROPOSONS */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
            Ce que nous proposons
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-2xl mx-auto">
            Au détail pour les particuliers ou en gros pour les professionnels, en neuf ou en occasion.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OFFER.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => goToForm()}
              className="text-left rounded-2xl border border-neutral-800 hover:border-amber-400/50 bg-neutral-900/60 p-5 space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center">
                <item.icon className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="font-bold text-sm text-white">{item.title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">{item.text}</p>
            </button>
          ))}
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight text-center">
          Comment ça marche ?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STEPS.map((step) => (
            <div key={step.title} className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center">
                <step.icon className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="font-bold text-white">{step.title}</h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FORMULAIRE */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <PartRequestSection prefillPlate={prefillPlate} />
      </div>

      {/* FAQ */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-4">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight text-center">
          Questions fréquentes
        </h2>
        <div className="space-y-3">
          {FAQ.map((item) => (
            <details key={item.q} className="group rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5">
              <summary className="cursor-pointer list-none font-semibold text-sm text-white flex items-center justify-between gap-3">
                <span>{item.q}</span>
                <span className="text-amber-400 group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="pt-3 text-xs sm:text-sm text-neutral-400 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl bg-amber-400 p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-display font-extrabold text-2xl text-neutral-950">Besoin d’une pièce ?</p>
            <p className="text-sm text-neutral-900">Pièce neuve ou d’occasion, carrosserie, moteur, réparation électronique : devis gratuit.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => goToForm()}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 text-amber-400" />
              <span>Demander mon devis gratuit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('entretien');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-neutral-950/10 hover:bg-neutral-950/20 text-neutral-950 font-bold text-sm border border-neutral-950/30 transition-colors cursor-pointer"
            >
              <Wrench className="w-4 h-4" />
              <span>Voir les tarifs de pose</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
