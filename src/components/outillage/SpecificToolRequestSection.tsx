import React, { useState, useMemo, useEffect } from 'react';
import { ToolDeliveryMode } from '../../types';
import { TOOL_DOMAINS } from '../../data/toolsData';
import { COMPANY_INFO } from '../../data/servicesData';
import { checkMelLocation } from '../../utils/melValidation';
import { trackEvent } from '../../utils/analytics';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Gift,
  Mail,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react';
import { FestiveCornerOrnament } from '../FestiveDecor';

interface SpecificToolRequestSectionProps {
  prefillTool?: string | null;
}

export const SpecificToolRequestSection: React.FC<SpecificToolRequestSectionProps> = ({
  prefillTool,
}) => {
  const [clientType, setClientType] = useState<'particulier' | 'professionnel'>('particulier');
  const [deliveryMode, setDeliveryMode] = useState<ToolDeliveryMode>('relay');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    domain: TOOL_DOMAINS[0] || 'Mécanique automobile',
    toolWanted: '',
    brandAndRef: '',
    quantity: '1',
    cityPostalCode: '',
    budgetOrDelay: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (prefillTool) {
      setSubmitted(false);
      setForm((prev) => ({
        ...prev,
        toolWanted: prefillTool,
      }));
    }
  }, [prefillTool]);

  const melCheck = useMemo(() => checkMelLocation(form.cityPostalCode), [form.cityPostalCode]);
  const isPickupImpossible = deliveryMode === 'pickup' && melCheck.status === 'outside_mel';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setFormError('Veuillez renseigner votre nom complet.');
      return;
    }
    const phoneClean = form.phone.replace(/[\s.-]/g, '');
    if (!/^(?:(?:\+|00)33|0)[1-9]\d{8}$/.test(phoneClean)) {
      setFormError('Veuillez saisir un numéro de téléphone valide (ex: 06 12 34 56 78).');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormError('Veuillez saisir une adresse email valide.');
      return;
    }
    if (!form.toolWanted.trim()) {
      setFormError('Veuillez préciser l’outil ou l’équipement recherché.');
      return;
    }
    if (!form.cityPostalCode.trim()) {
      setFormError('Veuillez indiquer votre ville ou code postal.');
      return;
    }
    if (deliveryMode === 'pickup' && melCheck.status !== 'in_mel') {
      setFormError(
        melCheck.message ||
          'Impossible : la remise en main propre (0 €) est réservée uniquement à la Métropole Européenne de Lille (MEL).'
      );
      return;
    }

    setIsSubmitting(true);
    trackEvent('specific_tool_request_submitted', {
      domain: form.domain,
      clientType,
      deliveryMode,
    });

    const deliveryLabel =
      deliveryMode === 'pickup'
        ? 'Main propre (Métropole Lilloise — 0 €)'
        : deliveryMode === 'relay'
          ? 'Point Relais Mondial Relay'
          : 'Livraison à domicile';

    try {
      const formPayload = new FormData();
      formPayload.append('type', 'DEMANDE OUTILLAGE SPECIFIQUE WAM AUTO');
      formPayload.append('clientType', clientType === 'professionnel' ? 'Professionnel' : 'Particulier');
      formPayload.append('name', form.fullName.trim());
      formPayload.append('phone', form.phone.trim());
      formPayload.append('email', form.email.trim());
      formPayload.append('domain', form.domain);
      formPayload.append('toolWanted', form.toolWanted.trim());
      formPayload.append('brandAndRef', form.brandAndRef.trim() || 'Non précisée');
      formPayload.append('quantity', form.quantity.trim() || '1');
      formPayload.append('cityPostalCode', form.cityPostalCode.trim());
      formPayload.append('deliveryMode', deliveryLabel);
      formPayload.append(
        'message',
        `DEMANDE D'OUTILLAGE SPÉCIFIQUE (${clientType.toUpperCase()})\n` +
          `Domaine : ${form.domain}\n` +
          `Outil recherché : ${form.toolWanted.trim()}\n` +
          `Marque / Référence souhaitée : ${form.brandAndRef.trim() || 'Aucune préférence'}\n` +
          `Quantité : ${form.quantity.trim() || '1'}\n` +
          `Réception souhaitée : ${deliveryLabel} (${form.cityPostalCode.trim()})\n` +
          `Budget / Délai : ${form.budgetOrDelay.trim() || 'Non précisé'}\n\n` +
          `Précisions client :\n${form.notes.trim() || 'Aucune précision supplémentaire'}`
      );

      await fetch('https://formbold.com/s/oeYw5', {
        method: 'POST',
        body: formPayload,
        headers: { Accept: 'application/json' },
      });
    } catch (err) {
      console.warn('Specific tool request dispatch:', err);
    } finally {
      setIsSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <section
      id="demande-outillage-specifique"
      className="scroll-mt-24 relative overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900/60 p-6 sm:p-10"
    >
      <FestiveCornerOrnament className="absolute top-0 right-0 w-36 h-24 opacity-60" />
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Info Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span>Approvisionnement sur demande</span>
              <span aria-hidden="true" className="text-neutral-600">·</span>
              <span className="text-neutral-300">Tous domaines</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight text-balance">
              Demande d’outillage spécifique
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Vous recherchez un outil particulier, une référence précise ou un lot sur mesure non affiché en ligne (mécanique, bâtiment, électricité, plomberie, agricole, poids lourds, atelier) ? Décrivez-nous votre besoin : WAM Auto interroge ses fournisseurs et vous répond avec tarif et délai.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-neutral-300 pt-1">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Recherche multi-marques tous domaines (particuliers &amp; professionnels).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Tarifs étudiés à l’unité ou en lot / pack atelier complet.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Remise en main propre offerte sur la MEL ou expédition partout en France.</span>
            </li>
          </ul>

          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold text-neutral-200 transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span className="tabular-nums">{COMPANY_INFO.phoneFormatted}</span>
            </a>
            <a
              href={`https://wa.me/33782993591?text=${encodeURIComponent(
                'Bonjour WAM Auto, je souhaite commander un outillage spécifique :'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Demander sur WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="p-8 rounded-2xl bg-neutral-950 border border-emerald-500/30 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-white">
                Demande d’outillage spécifique envoyée !
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
                Merci <strong className="text-white">{form.fullName}</strong>. WAM Auto étudie la disponibilité pour <strong className="text-amber-300">{form.toolWanted}</strong> et vous rappelle au <span className="font-mono text-amber-400">{form.phone}</span> avec le meilleur tarif et délai.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({
                    fullName: '',
                    phone: '',
                    email: '',
                    domain: TOOL_DOMAINS[0] || 'Mécanique automobile',
                    toolWanted: '',
                    brandAndRef: '',
                    quantity: '1',
                    cityPostalCode: '',
                    budgetOrDelay: '',
                    notes: '',
                  });
                }}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs cursor-pointer transition-colors"
              >
                Faire une nouvelle demande
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-5 sm:p-7 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4"
            >
              {/* Client Type Segmented Control */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-800/80">
                <span className="text-xs font-bold text-neutral-300">Vous êtes :</span>
                <div className="inline-flex p-1 rounded-xl bg-neutral-900 border border-neutral-800 gap-1">
                  <button
                    type="button"
                    onClick={() => setClientType('particulier')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      clientType === 'particulier'
                        ? 'bg-amber-400 text-neutral-950 font-bold'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Particulier
                  </button>
                  <button
                    type="button"
                    onClick={() => setClientType('professionnel')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      clientType === 'professionnel'
                        ? 'bg-amber-400 text-neutral-950 font-bold'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Professionnel / Entreprise
                  </button>
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder={clientType === 'professionnel' ? 'Nom / Société *' : 'Nom & Prénom *'}
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="tel"
                  required
                  placeholder="Téléphone *"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="email"
                  required
                  placeholder="Email *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Domain + Tool Wanted */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={form.domain}
                  onChange={(e) => setForm({ ...form, domain: e.target.value })}
                  aria-label="Domaine d’outillage concerné"
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  {TOOL_DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      Domaine : {d}
                    </option>
                  ))}
                  <option value="Autre domaine">Autre domaine spécifique</option>
                </select>

                <input
                  type="text"
                  required
                  placeholder="Outil, référence ou carte cadeau virtuelle *"
                  value={form.toolWanted}
                  onChange={(e) => setForm({ ...form, toolWanted: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Quick Christmas Virtual Gift Card Selectors */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
                  <Gift className="w-3.5 h-3.5 text-red-400" />
                  <span>Cartes cadeaux virtuelles Noël (e-mail) :</span>
                </span>
                {[
                  'Carte cadeau virtuelle WAM Auto 25 €',
                  'Carte cadeau virtuelle WAM Auto 50 €',
                  'Carte cadeau virtuelle WAM Auto 100 €',
                ].map((cardLabel) => (
                  <button
                    key={cardLabel}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, toolWanted: cardLabel }))}
                    className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      form.toolWanted === cardLabel
                        ? 'bg-amber-400 text-neutral-950 border-amber-400 font-bold'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-amber-400/50'
                    }`}
                  >
                    {cardLabel.replace('Carte cadeau virtuelle WAM Auto ', '')}
                  </button>
                ))}
                <span className="inline-flex items-center gap-1 text-neutral-400">
                  <Mail className="w-3 h-3 text-emerald-400" />
                  <span>Envoi numérique</span>
                </span>
              </div>

              {/* Brand / Ref + Quantity + Budget/Delay */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Marque / Réf. souhaitée (optionnel)"
                  value={form.brandAndRef}
                  onChange={(e) => setForm({ ...form, brandAndRef: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  placeholder="Quantité (ex: 1, lot de 5)"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  placeholder="Budget ou délai souhaité"
                  value={form.budgetOrDelay}
                  onChange={(e) => setForm({ ...form, budgetOrDelay: e.target.value })}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Delivery Mode + City */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'relay', label: 'Mondial Relay' },
                    { id: 'home', label: 'À domicile' },
                    { id: 'pickup', label: 'Main propre MEL (0 €)' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setDeliveryMode(mode.id as ToolDeliveryMode)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        deliveryMode === mode.id
                          ? mode.id === 'pickup' && isPickupImpossible
                            ? 'bg-red-500/15 border-red-500 text-red-300'
                            : 'bg-amber-400/15 border-amber-400 text-amber-300'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  required
                  placeholder={
                    deliveryMode === 'pickup'
                      ? 'Ville / Code postal (Métropole Lilloise uniquement) *'
                      : 'Ville / Code postal de livraison *'
                  }
                  value={form.cityPostalCode}
                  onChange={(e) => {
                    setForm({ ...form, cityPostalCode: e.target.value });
                    if (formError) setFormError('');
                  }}
                  className={`w-full bg-neutral-900 border rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors ${
                    isPickupImpossible
                      ? 'border-red-500 focus:border-red-400'
                      : deliveryMode === 'pickup' && melCheck.status === 'in_mel'
                        ? 'border-emerald-500/70 focus:border-emerald-400'
                        : 'border-neutral-800 focus:border-amber-400'
                  }`}
                />

                {isPickupImpossible && (
                  <p className="text-[11px] text-red-400 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Impossible : ville ou code postal hors MEL. Choisissez Mondial Relay ou Livraison à domicile.
                    </span>
                  </p>
                )}
                {deliveryMode === 'pickup' && melCheck.status === 'in_mel' && (
                  <p className="text-[11px] text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Commune / CP dans la MEL · Remise en main propre possible (0 €).</span>
                  </p>
                )}
              </div>

              <textarea
                rows={3}
                placeholder="Précisions techniques (tension 12/24V/230V, dimensions, usage intensif, accessoires associés...)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 resize-none"
              />

              <button
                type="submit"
                disabled={isSubmitting || isPickupImpossible}
                className="w-full py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-neutral-950 font-bold text-xs tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isPickupImpossible
                    ? 'Main propre impossible (hors MEL)'
                    : isSubmitting
                      ? 'Envoi en cours...'
                      : 'Envoyer ma demande d’outillage'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
