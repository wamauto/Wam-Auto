import React, { useState } from 'react';
import { COMPANY_INFO } from '../../data/servicesData';
import { trackEvent } from '../../utils/analytics';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Phone,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Send,
  Wrench,
} from 'lucide-react';

export const ToolSavSection: React.FC = () => {
  const [savFormOpen, setSavFormOpen] = useState(false);
  const [savForm, setSavForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    productRef: '',
    purchaseDate: '',
    issueDescription: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savSubmitted, setSavSubmitted] = useState(false);
  const [savError, setSavError] = useState('');

  const savSteps = [
    {
      step: '01.',
      title: 'Signalement & justificatif',
      desc: 'Contactez WAM Auto par téléphone, WhatsApp ou via le formulaire SAV ci-dessous en précisant votre nom, la référence du produit, la date d’achat et une description (photo ou courte vidéo si possible).',
    },
    {
      step: '02.',
      title: 'Vérification & ouverture SAV',
      desc: 'Nous vérifions les conditions de garantie sous 24 à 48 h ouvrées et ouvrons directement le dossier technique auprès du fabricant (Sodiflash, Stilker, Drakkar…) sans démarche complexe pour vous.',
    },
    {
      step: '03.',
      title: 'Réparation ou échange',
      desc: 'Selon le diagnostic du constructeur, nous organisons la prise en charge atelier : réparation sous garantie, envoi d’une pièce de remplacement ou échange à neuf du matériel défectueux.',
    },
    {
      step: '04.',
      title: 'Retour rapide chez vous',
      desc: 'Dès validation et réception du matériel remis en état ou remplacé, vous le récupérez gratuitement en main propre sur la Métropole Lilloise ou via réexpédition suivie.',
    },
  ];

  const handleSavSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavError('');

    if (!savForm.fullName.trim() || savForm.fullName.trim().length < 2) {
      setSavError('Veuillez renseigner votre nom complet.');
      return;
    }
    const phoneClean = savForm.phone.replace(/[\s.-]/g, '');
    if (!/^(?:(?:\+|00)33|0)[1-9]\d{8}$/.test(phoneClean)) {
      setSavError('Veuillez saisir un numéro de téléphone valide (ex: 06 12 34 56 78).');
      return;
    }
    if (!savForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(savForm.email.trim())) {
      setSavError('Veuillez saisir une adresse email valide.');
      return;
    }
    if (!savForm.productRef.trim()) {
      setSavError('Veuillez indiquer le nom ou la référence de l’outil concerné.');
      return;
    }
    if (!savForm.issueDescription.trim() || savForm.issueDescription.trim().length < 10) {
      setSavError('Décrivez brièvement le dysfonctionnement constaté.');
      return;
    }

    setIsSubmitting(true);
    trackEvent('sav_warranty_submitted', { productRef: savForm.productRef.trim() });

    try {
      const formPayload = new FormData();
      formPayload.append('type', 'DEMANDE SAV & GARANTIE OUTILLAGE WAM AUTO');
      formPayload.append('name', savForm.fullName.trim());
      formPayload.append('phone', savForm.phone.trim());
      formPayload.append('email', savForm.email.trim());
      formPayload.append('productRef', savForm.productRef.trim());
      formPayload.append('purchaseDate', savForm.purchaseDate.trim() || 'Non précisée');
      formPayload.append(
        'message',
        `DOSSIER SAV / GARANTIE\nProduit / Réf : ${savForm.productRef.trim()}\nDate d'achat : ${savForm.purchaseDate.trim() || 'Non précisée'}\n\nDescription du problème :\n${savForm.issueDescription.trim()}`
      );

      await fetch('https://formbold.com/s/oeYw5', {
        method: 'POST',
        body: formPayload,
        headers: { Accept: 'application/json' },
      });
    } catch (err) {
      console.warn('SAV dispatch:', err);
    } finally {
      setIsSubmitting(false);
      setSavSubmitted(true);
    }
  };

  return (
    <section
      id="sav-garanties"
      className="scroll-mt-24 rounded-3xl border border-neutral-800 bg-neutral-900/60 p-6 sm:p-10 space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-neutral-800">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Service Après-Vente &amp; Garanties Constructeur</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span className="text-neutral-300">Outils Drakkar garantis à vie · 10 ans outils Stilker · 2 à 3 ans équipements</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight text-balance">
            SAV &amp; Garanties : comment ça marche ?
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            Tous nos équipements neufs bénéficient de leur <strong className="text-white">garantie fabricant officielle</strong> : <strong className="text-white">garantie à vie sur les outils de la servante Drakkar</strong> (3 ans sur la servante), <strong className="text-white">10 ans sur l’outillage des servantes Stilker</strong> (2 ans sur la servante), 2 ans sur les enrouleurs Stilker &amp; Kit Caméra Sodiflash et 3 ans sur le Gyrophare LED Sodiflash. WAM Auto reste votre interlocuteur unique pour gérer votre dossier SAV de A à Z.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSavFormOpen((prev) => !prev);
              setSavSubmitted(false);
            }}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
          >
            <Wrench className="w-4 h-4" />
            <span>Déclarer un SAV / Garantie</span>
            {savFormOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <a
            href={`https://wa.me/33782993591?text=${encodeURIComponent(
              'Bonjour WAM Auto, je souhaite ouvrir un dossier SAV / Garantie.\n- Produit & Réf :\n- Date d’achat :\n- Problème constaté :'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-4 h-4" />
            <span>SAV WhatsApp</span>
          </a>

          <a
            href={`tel:${COMPANY_INFO.phone}`}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-semibold text-xs transition-colors whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-amber-400" />
            <span className="tabular-nums">{COMPANY_INFO.phoneFormatted}</span>
          </a>
        </div>
      </div>

      {/* 4-Step SAV Process */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {savSteps.map((item) => (
          <div
            key={item.step}
            className="p-5 rounded-2xl bg-neutral-950/70 border border-neutral-800/90 space-y-2.5"
          >
            <span className="font-mono text-xs font-bold text-amber-400 block">
              {item.step}
            </span>
            <h3 className="font-display font-bold text-base text-white">
              {item.title}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Coverage Rules: Covered vs Excluded */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div className="p-5 rounded-2xl bg-neutral-950/60 border border-neutral-800 space-y-3">
          <h3 className="font-display font-bold text-sm text-white">
            Ce qui est pris en charge sous garantie
          </h3>
          <ul className="space-y-2 text-xs text-neutral-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Défaut de fabrication ou vice matériel d’origine dès réception ou à l’usage normal.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Panne électrique ou électronique (alimentation 12/24V, écran HD, module LED, faisceau).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Dysfonctionnement mécanique interne (ressort de rappel, cliquet de blocage, articulation) conforme aux préconisations.</span>
            </li>
          </ul>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-950/60 border border-neutral-800 space-y-3">
          <h3 className="font-display font-bold text-sm text-white">
            Exclusions de garantie &amp; bonnes pratiques
          </h3>
          <ul className="space-y-2 text-xs text-neutral-400">
            <li className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Casse suite à une chute, un choc mécanique, un écrasement ou une immersion non prévue.</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Branchement incorrect (inversion de polarité, surtension) ou dépassement des limites techniques (ex. pression &gt; 20 bar).</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Démontage ou modification du produit par l’utilisateur, ainsi que l’usure normale des pièces d’usage.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Expandable Inline SAV Declaration Form */}
      {savFormOpen && (
        <div className="pt-4 border-t border-neutral-800">
          {savSubmitted ? (
            <div className="p-6 rounded-2xl bg-neutral-950 border border-emerald-500/30 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-white">
                Demande SAV enregistrée
              </h3>
              <p className="text-xs text-neutral-300 max-w-lg mx-auto leading-relaxed">
                Merci <strong className="text-white">{savForm.fullName}</strong>. WAM Auto examine votre dossier pour <strong className="text-amber-300">{savForm.productRef}</strong> et vous recontacte sous 24 à 48 h ouvrées au <span className="font-mono text-amber-400">{savForm.phone}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSavSubmitted(false);
                  setSavForm({
                    fullName: '',
                    phone: '',
                    email: '',
                    productRef: '',
                    purchaseDate: '',
                    issueDescription: '',
                  });
                }}
                className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold text-white cursor-pointer"
              >
                Faire une autre déclaration SAV
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSavSubmit}
              className="p-5 sm:p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-base text-white">
                    Déclaration de prise en charge SAV / Garantie
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Indiquez votre référence et le souci rencontré pour lancer l’ouverture du dossier fabricant.
                  </p>
                </div>
              </div>

              {savError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{savError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nom & Prénom *"
                  value={savForm.fullName}
                  onChange={(e) => setSavForm({ ...savForm, fullName: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="tel"
                  required
                  placeholder="Téléphone *"
                  value={savForm.phone}
                  onChange={(e) => setSavForm({ ...savForm, phone: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="email"
                  required
                  placeholder="Email *"
                  value={savForm.email}
                  onChange={(e) => setSavForm({ ...savForm, email: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Produit & Référence (ex: Enrouleur Stilker Réf. 51323) *"
                  value={savForm.productRef}
                  onChange={(e) => setSavForm({ ...savForm, productRef: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  placeholder="Date d’achat approximative ou N° commande"
                  value={savForm.purchaseDate}
                  onChange={(e) => setSavForm({ ...savForm, purchaseDate: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <textarea
                rows={3}
                required
                placeholder="Décrivez le défaut ou la panne constatée *"
                value={savForm.issueDescription}
                onChange={(e) => setSavForm({ ...savForm, issueDescription: e.target.value })}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 resize-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-neutral-500">
                  Vous pourrez aussi envoyer vos photos/vidéos par WhatsApp au {COMPANY_INFO.phoneFormatted}.
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-neutral-950 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Envoi en cours...' : 'Envoyer ma déclaration SAV'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
};
