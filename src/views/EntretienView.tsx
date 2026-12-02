import React, { useState } from 'react';
import { PageView, MaintenanceCategory, MaintenanceServiceItem } from '../types';
import { 
  MAINTENANCE_SERVICES, 
  MAINTENANCE_CATEGORIES, 
  MAINTENANCE_NOTICE 
} from '../data/maintenanceData';
import { COMPANY_INFO } from '../data/servicesData';
import { CITY_PAGES } from '../data/cityPagesData';
import { MECHANIC_FAQ_ITEMS } from '../utils/seoManager';
import { 
  Wrench, 
  Droplets, 
  Disc, 
  Zap, 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Phone, 
  CalendarCheck, 
  HelpCircle, 
  Calculator, 
  ShieldCheck, 
  Clock, 
  Plus, 
  Check, 
  Info,
  Car
} from 'lucide-react';

interface EntretienViewProps {
  onNavigate: (page: PageView) => void;
  onBookMaintenance: (selectedItems: string[], customNote?: string) => void;
}

export const EntretienView: React.FC<EntretienViewProps> = ({ 
  onNavigate, 
  onBookMaintenance 
}) => {
  const [activeCategory, setActiveCategory] = useState<MaintenanceCategory | 'all'>('all');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(['vidange-huile-filtre', 'filtre-habitacle']);
  const [customRequestText, setCustomRequestText] = useState('');

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredServices = activeCategory === 'all' 
    ? MAINTENANCE_SERVICES 
    : MAINTENANCE_SERVICES.filter((s) => s.category === activeCategory);

  // Calculate live total for selected numeric services
  const selectedServices = MAINTENANCE_SERVICES.filter((s) => selectedServiceIds.includes(s.id));
  const numericTotal = selectedServices.reduce((sum, item) => {
    return typeof item.price === 'number' ? sum + item.price : sum;
  }, 0);
  const hasDevisItem = selectedServices.some((item) => item.price === 'devis') || customRequestText.trim().length > 0;

  const handleBookSelected = () => {
    const itemNames = selectedServices.map((s) => `${s.name} (${typeof s.price === 'number' ? s.price + '€' : 'sur devis'})`);
    onBookMaintenance(itemNames, customRequestText);
    onNavigate('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookCompletePack = () => {
    onBookMaintenance(['Formule Entretien Complet (à partir de 90€)']);
    onNavigate('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCategoryIcon = (cat: MaintenanceCategory) => {
    switch (cat) {
      case 'vidange_filtres':
        return <Droplets className="w-4 h-4 text-amber-400" />;
      case 'freinage':
        return <Disc className="w-4 h-4 text-amber-400" />;
      case 'moteur':
        return <Wrench className="w-4 h-4 text-amber-400" />;
      case 'electrique':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'electronique':
        return <Cpu className="w-4 h-4 text-amber-400" />;
      case 'autre':
      default:
        return <Sparkles className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-16 md:space-y-24 pb-20 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* 1. Hero Header with Announcement */}
      <section className="text-center max-w-4xl mx-auto space-y-5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-400 text-xs font-bold tracking-wide uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Toute mécanique &amp; entretien à domicile</span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight">
          Toute Mécanique &amp; Révision <br className="hidden sm:inline" />
          <span className="text-gold-gradient">Directement Chez Vous</span>
        </h1>

        <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
          Plus besoin de bloquer votre demi-journée en concession ou au garage. 
          WAM Auto réalise <strong>toute mécanique à domicile</strong> : <strong>vidanges, filtres, plaquettes et disques de frein, bougies, courroies, distribution, embrayage, amortisseurs, alternateur et révisions complètes</strong> 
          sur votre lieu de stationnement dans la Métropole Lilloise et les Hauts-de-France.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/15 border border-amber-400/35 text-xs text-amber-300 font-medium">
            <Wrench className="w-3.5 h-3.5 text-amber-400" />
            <span>Tarifs : uniquement la main d'œuvre (hors pièces)</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Déplacement offert sur Lille & Métropole</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Disponible 7j/7 du Lundi au Dimanche</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Respect du carnet d’entretien constructeur</span>
          </div>
        </div>
      </section>

      {/* 2. Flagship Pack: Formule Entretien Complet */}
      <section className="relative rounded-3xl overflow-hidden border-2 border-amber-400/60 bg-gradient-to-br from-neutral-900 via-neutral-900/90 to-neutral-950 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-neutral-950 text-xs font-black uppercase tracking-wider">
              ⭐ Formule Tout-en-un Recommandée
            </div>
            
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              Formule Entretien Complet — à partir de 90 €
            </h2>
            
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              La solution idéale pour remettre à neuf votre véhicule sans tracas. Tout est pris en charge lors d’un seul déplacement avec matériel professionnel et contrôles rigoureux.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {[
                'Vidange complète moteur (huile neuve & remplacement filtre à huile)',
                'Remplacement de tous les filtres (filtre à air, habitacle, carburant)',
                'Contrôle et mise à niveau de l’ensemble des fluides (frein, LDR, lave-glace)',
                'Diagnostic électronique complet avec valise professionnelle',
                'Effacement des voyants & remise à zéro du compteur de révision',
                'Contrôle visuel de sécurité : plaquettes, disques, pneus, éclairage, rotules'
              ].map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-neutral-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center lg:items-end justify-center gap-4 p-6 rounded-2xl bg-neutral-950/80 border border-neutral-800">
            <div className="text-center lg:text-right">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 block">
                Uniquement la main d’œuvre dès
              </span>
              <span className="font-display font-black text-4xl sm:text-5xl text-amber-400 tabular-nums">
                90 €
              </span>
              <span className="text-[11px] text-neutral-400 block mt-1">
                TTC · Pièces fournies ou commandées
              </span>
            </div>

            <button
              onClick={handleBookCompletePack}
              className="w-full py-3.5 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-98 text-neutral-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
            >
              <CalendarCheck className="w-4 h-4 text-neutral-950" />
              <span>Réserver cette formule</span>
            </button>

            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="text-[11px] text-neutral-400 hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>Ou appelez le {COMPANY_INFO.phoneFormatted}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3. Interactive Pricing Grid & Simulator */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-800 pb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
              Grille Tarifaire Complète
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white mt-1">
              Tous nos tarifs de révision & entretien
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Cochez les prestations de votre choix pour estimer votre coût total et pré-remplir votre demande.
            </p>
          </div>

          {/* Category filter pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-amber-400 text-neutral-950 font-bold'
                  : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              Toutes les prestations ({MAINTENANCE_SERVICES.length})
            </button>
            {MAINTENANCE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-amber-400 text-neutral-950 font-bold'
                    : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Services List / Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredServices.map((service) => {
            const isSelected = selectedServiceIds.includes(service.id);
            return (
              <div
                key={service.id}
                onClick={() => toggleService(service.id)}
                className={`group relative rounded-2xl p-5 border transition-all cursor-pointer flex flex-col justify-between select-none ${
                  isSelected 
                    ? 'bg-amber-400/10 border-amber-400/80 shadow-md shadow-amber-400/10' 
                    : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-neutral-950 border border-neutral-800">
                        {getCategoryIcon(service.category)}
                      </span>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                        {service.categoryLabel}
                      </span>
                    </div>

                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                      isSelected 
                        ? 'bg-amber-400 border-amber-400 text-neutral-950' 
                        : 'border-neutral-700 bg-neutral-950 group-hover:border-neutral-500'
                    }`}>
                      {isSelected ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Plus className="w-3 h-3 text-neutral-500" />}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-base text-white flex items-center gap-1.5">
                      <span>{service.name}</span>
                      {service.hasAsterisk && (
                        <span className="text-amber-400 font-bold" title="Voir conditions en bas de page">*</span>
                      )}
                    </h3>

                    {service.badge && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/30 text-amber-400 text-[10px] font-bold">
                        {service.badge}
                      </span>
                    )}

                    {service.description && (
                      <p className="text-xs text-neutral-400 leading-relaxed mt-2">
                        {service.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-neutral-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-display font-black text-xl text-amber-400 tabular-nums">
                      {typeof service.price === 'number' ? `${service.price} €` : 'Sur devis'}
                    </span>
                    {service.unit && (
                      <span className="text-[10px] text-neutral-400 block font-medium">
                        {service.unit}
                      </span>
                    )}
                  </div>

                  <span className={`text-xs font-semibold transition-colors ${
                    isSelected ? 'text-amber-400' : 'text-neutral-500 group-hover:text-neutral-300'
                  }`}>
                    {isSelected ? 'Sélectionné' : '+ Ajouter'}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Special "Autre prestation" custom request card */}
          <div className="rounded-2xl p-5 border border-neutral-800 bg-neutral-950/80 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
                  Demande Spécifique
                </span>
              </div>

              <h3 className="font-display font-bold text-base text-white">
                Autre prestation ou révision spécifique ?
              </h3>
              
              <p className="text-xs text-neutral-400">
                Vous avez besoin d’une intervention qui n’est pas dans la liste ci-dessus ? Précisez-la ici :
              </p>

              <textarea
                rows={2}
                value={customRequestText}
                onChange={(e) => setCustomRequestText(e.target.value)}
                placeholder="Ex: Remplacement lève-vitre, vanne EGR, capteur PMH, rotule de direction..."
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl p-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>

            <div className="pt-2 flex items-center justify-between text-xs text-neutral-400">
              <span>Étude & devis gratuit</span>
              <span className="font-bold text-amber-400">Sur mesure</span>
            </div>
          </div>
        </div>

        {/* 4. Live Sticky / Summary Bar */}
        <div className="p-5 sm:p-6 rounded-2xl bg-neutral-900 border border-neutral-700/80 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Estimation de votre révision ({selectedServices.length} prestation{selectedServices.length > 1 ? 's' : ''})
              </span>
            </div>
            
            <p className="text-xs text-neutral-400">
              {selectedServices.length === 0 ? (
                'Sélectionnez une ou plusieurs prestations pour calculer votre tarif estimé.'
              ) : (
                <span>
                  Prestations sélectionnées : {selectedServices.map(s => s.name).join(', ')}
                  {customRequestText.trim() && ` + Demande : "${customRequestText}"`}
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <span className="text-[10px] uppercase font-semibold text-neutral-400 block">
                Total estimé main d’œuvre
              </span>
              <span className="font-display font-black text-3xl text-amber-400 tabular-nums">
                {numericTotal} €
                {hasDevisItem && <span className="text-sm font-normal text-neutral-400"> + devis</span>}
              </span>
            </div>

            <button
              onClick={handleBookSelected}
              disabled={selectedServices.length === 0 && !customRequestText.trim()}
              className="py-3 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed active:scale-98 text-neutral-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md shadow-amber-500/20"
            >
              <span>Valider & Prendre RDV</span>
              <ArrowRight className="w-4 h-4 text-neutral-950" />
            </button>
          </div>
        </div>
      </section>

      {/* 4B. Processus Achat des Pièces en 4 étapes */}
      <section className="relative rounded-3xl overflow-hidden border border-amber-400/40 bg-gradient-to-br from-neutral-900 via-neutral-900/90 to-neutral-950 p-6 sm:p-10 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-5">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
              Démarche Transparente & Sans Tracas
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              Comment se déroule l'achat des pièces & votre révision ?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300">
              <strong className="text-amber-400">Rappel : Le tarif est uniquement la main d'œuvre.</strong> Pour l'achat de vos pièces détachées, voici la marche à suivre :
            </p>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 shrink-0">
            Processus 4 Étapes
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl p-5 bg-neutral-950/80 border border-neutral-800 space-y-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400 text-neutral-950 font-black text-sm flex items-center justify-center">
              1
            </div>
            <h3 className="font-bold text-sm text-white">Le client fait sa demande</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Sélectionnez vos prestations dans le simulateur ou détaillez votre besoin, puis validez avec vos coordonnées et votre véhicule.
            </p>
          </div>

          <div className="rounded-2xl p-5 bg-neutral-950/80 border border-neutral-800 space-y-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400 text-neutral-950 font-black text-sm flex items-center justify-center">
              2
            </div>
            <h3 className="font-bold text-sm text-white">Rappel du technicien</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Le technicien WAM Auto recontacte le client le lendemain tout au plus avec le tarif exact des pièces adaptées à son véhicule.
            </p>
          </div>

          <div className="rounded-2xl p-5 bg-neutral-950/80 border border-neutral-800 space-y-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400 text-neutral-950 font-black text-sm flex items-center justify-center">
              3
            </div>
            <h3 className="font-bold text-sm text-white">Validation & Paiement</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Le client est d'accord avec le prix et réalise un lien de paiement bancaire pour payer en premier temps la pièce à commander.
            </p>
          </div>

          <div className="rounded-2xl p-5 bg-neutral-950/80 border border-neutral-800 space-y-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400 text-neutral-950 font-black text-sm flex items-center justify-center">
              4
            </div>
            <h3 className="font-bold text-sm text-white">Réception & Confirmation</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              La pièce arrive et le technicien prévient le client pour confirmer le rendez-vous (ou trouver une autre date si elle arrive après celle demandée).
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-semibold text-sm">
            Engagement sérénité : Toute erreur de pièce est intégralement remboursée par WAM Auto.
          </span>
        </div>
      </section>

      {/* 5. Explanatory Notes & Conditions */}
      <section className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
          <Info className="w-4 h-4 shrink-0" />
          <span>Informations & Transparence tarifaire</span>
        </div>
        
        <p className="text-xs text-amber-300 leading-relaxed font-semibold">
          <strong>Important :</strong> Tous les tarifs indiqués correspondent uniquement à la main d'œuvre.
        </p>

        <p className="text-xs text-neutral-300 leading-relaxed">
          <strong>(*) Précision sur les prestations marquées d’un astérisque :</strong> {MAINTENANCE_NOTICE.asteriskExplanation}
        </p>

        <p className="text-xs text-neutral-400 leading-relaxed">
          <strong>Fourniture des pièces :</strong> Le client est libre d’acheter lui-même ses pièces (en respectant les références constructeur) ou de confier la commande au technicien WAM Auto selon la démarche sécurisée en 4 étapes ci-dessus.
        </p>
      </section>

      {/* 6. Why choose WAM Auto for maintenance */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Les Avantages du Domicile
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
            Pourquoi faire réviser sa voiture chez soi ?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Zéro perte de temps',
              desc: 'Pas de trajet, pas de salle d’attente froide ni d’obligation de poser un jour de congé. Le technicien vient à vous.',
              icon: <Clock className="w-5 h-5 text-amber-400" />
            },
            {
              title: 'Transparence totale',
              desc: 'Vous pouvez assister à l’intervention, poser vos questions en direct et constater de vos yeux l’état des pièces changées.',
              icon: <ShieldCheck className="w-5 h-5 text-amber-400" />
            },
            {
              title: 'Garantie constructeur',
              desc: 'Les révisions respectent les préconisations des constructeurs avec effacement conforme du témoin de bord.',
              icon: <CheckCircle2 className="w-5 h-5 text-amber-400" />
            },
            {
              title: 'Tarifs compétitifs',
              desc: 'Sans les coûts de structure d’un grand garage, nous vous offrons le meilleur rapport qualité/prix de la métropole lilloise.',
              icon: <Car className="w-5 h-5 text-amber-400" />
            }
          ].map((item, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-center">
                {item.icon}
              </div>
              <h3 className="font-bold text-sm text-white pt-1">{item.title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6B. FAQ Mécanique à domicile + Pages Villes */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Questions Fréquentes
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
            FAQ – Mécanicien à domicile dans le Nord
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MECHANIC_FAQ_ITEMS.map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2"
            >
              <h3 className="font-bold text-sm text-white flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{item.q}</span>
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed pl-6">
                {item.a}
              </p>
            </div>
          ))}
        </div>

        <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
            Zones d’intervention mécanicien à domicile (MEL — Déplacement offert)
          </span>
          <div className="flex flex-wrap gap-2">
            {CITY_PAGES.map((city) => (
              <a
                key={city.id}
                href={city.slug}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(city.id);
                }}
                className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-amber-400/50 text-xs text-neutral-200 hover:text-amber-300 transition-colors"
              >
                Mécanicien à domicile {city.cityName}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Bottom CTA */}
      <section className="rounded-3xl border border-neutral-800 bg-neutral-900/80 p-8 sm:p-12 text-center space-y-6 relative overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-3">
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white">
            Une révision à prévoir sur votre voiture ?
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300">
            Contactez WAM Auto dès aujourd'hui pour bloquer votre date d’intervention dans le Nord et la métropole lilloise.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={() => {
              onBookMaintenance(['Entretien / Révision à domicile']);
              onNavigate('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="py-3.5 px-8 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-98 text-neutral-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
          >
            Demander un créneau d’entretien
          </button>
          
          <a
            href={`tel:${COMPANY_INFO.phone}`}
            className="py-3.5 px-6 rounded-xl bg-neutral-950 border border-neutral-700 hover:border-neutral-500 text-white font-bold text-xs transition-colors flex items-center gap-2"
          >
            <Phone className="w-4 h-4 text-amber-400" />
            <span>{COMPANY_INFO.phoneFormatted}</span>
          </a>
        </div>
      </section>
    </div>
  );
};
