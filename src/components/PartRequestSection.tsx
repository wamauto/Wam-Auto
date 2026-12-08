import React, { useEffect, useState } from 'react';
import { COMPANY_INFO } from '../data/servicesData';
import { trackEvent } from '../utils/analytics';
import { AlertCircle, Car, CheckCircle2, Cpu, MessageSquare, Phone, Send, Wrench } from 'lucide-react';

const VEHICLE_TYPES = ['Voiture', 'Moto / scooter', 'Utilitaire / camping-car'];
const CONDITIONS = ['Neuf ou occasion, peu importe', 'Neuf', 'Occasion'];

const EMPTY_FORM = {
  vehicleType: VEHICLE_TYPES[0],
  plate: '',
  vin: '',
  vehicle: '',
  partWanted: '',
  condition: CONDITIONS[0],
  fullName: '',
  phone: '',
  email: '',
  cityPostalCode: '',
  notes: '',
};

// Formate une plaque SIV (AB123CD -> AB-123-CD) ; laisse les autres formats tels quels.
export const formatPlate = (raw: string) => {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(clean)) {
    return `${clean.slice(0, 2)}-${clean.slice(2, 5)}-${clean.slice(5)}`;
  }
  return raw.toUpperCase();
};

interface PartRequestSectionProps {
  prefillPlate?: string | null;
}

export const PartRequestSection: React.FC<PartRequestSectionProps> = ({ prefillPlate }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [withFitting, setWithFitting] = useState<'piece' | 'pose' | 'reparation'>('piece');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (prefillPlate) {
      setSubmitted(false);
      setForm((prev) => ({ ...prev, plate: formatPlate(prefillPlate) }));
    }
  }, [prefillPlate]);

  const inputClass =
    'bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const plateClean = form.plate.replace(/[^A-Za-z0-9]/g, '');
    if (plateClean.length < 4 || plateClean.length > 10) {
      setFormError('Merci d’indiquer une plaque d’immatriculation valide (ex. AB-123-CD).');
      return;
    }
    if (!form.partWanted.trim()) {
      setFormError('Merci d’indiquer la pièce recherchée ou la réparation souhaitée.');
      return;
    }
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setFormError('Merci d’indiquer votre nom.');
      return;
    }
    const phoneClean = form.phone.replace(/[\s.-]/g, '');
    if (!/^(\+33|0)[1-9]\d{8}$/.test(phoneClean)) {
      setFormError('Merci d’indiquer un numéro de téléphone valide.');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormError('Merci d’indiquer une adresse email valide.');
      return;
    }

    setIsSubmitting(true);
    trackEvent('booking_submitted', { type: 'part_request', withFitting });

    const fittingLabel =
      withFitting === 'pose'
        ? 'Pièce + pose à domicile'
        : withFitting === 'reparation'
          ? 'Réparation électronique (ABS, mécatronique, clonage…)'
          : 'Pièce seule (sans pose)';

    try {
      const formPayload = new FormData();
      formPayload.append('type', 'DEMANDE DE PIECE AUTO WAM AUTO');
      formPayload.append('vehicleType', form.vehicleType);
      formPayload.append('plate', formatPlate(form.plate.trim()));
      formPayload.append('vin', form.vin.trim() || 'Non précisé');
      formPayload.append('vehicle', form.vehicle.trim() || 'Non précisé');
      formPayload.append('partWanted', form.partWanted.trim());
      formPayload.append(
        'condition',
        withFitting === 'reparation' ? 'Non applicable (réparation)' : form.condition
      );
      formPayload.append('fitting', fittingLabel);
      formPayload.append('name', form.fullName.trim());
      formPayload.append('phone', form.phone.trim());
      formPayload.append('email', form.email.trim());
      formPayload.append('cityPostalCode', form.cityPostalCode.trim() || 'Non précisé');
      formPayload.append(
        'message',
        `DEMANDE DE PIÈCE / RÉPARATION\n` +
          `Type de véhicule : ${form.vehicleType}\n` +
          `Plaque : ${formatPlate(form.plate.trim())}\n` +
          `VIN : ${form.vin.trim() || 'Non précisé'}\n` +
          `Véhicule (selon le client) : ${form.vehicle.trim() || 'Non précisé'}\n` +
          `Demande : ${form.partWanted.trim()}\n` +
          (withFitting === 'reparation' ? '' : `État souhaité : ${form.condition}\n`) +
          `Prestation : ${fittingLabel}\n` +
          `Ville / CP : ${form.cityPostalCode.trim() || 'Non précisé'}\n\n` +
          `Précisions client :\n${form.notes.trim() || 'Aucune précision supplémentaire'}`
      );

      await fetch('https://formbold.com/s/oeYw5', {
        method: 'POST',
        body: formPayload,
        headers: { Accept: 'application/json' },
      });
    } catch (err) {
      console.warn('Part request dispatch:', err);
    } finally {
      setIsSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <section
      id="demande-piece-auto"
      className="scroll-mt-24 relative overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900/60 p-6 sm:p-10"
    >
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Colonne info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Car className="w-4 h-4 shrink-0" />
              <span>Pièces auto &amp; moto sur devis</span>
              <span aria-hidden="true" className="text-neutral-600">·</span>
              <span className="text-neutral-300">Neuf &amp; occasion</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight text-balance">
              Demande de pièce par plaque d’immatriculation
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Indiquez votre plaque et votre besoin (pièce neuve ou d’occasion, carrosserie, moteur, boîte, réparation électronique) : WAM Auto identifie votre véhicule et vous envoie un devis gratuit avec prix et délai.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-neutral-300 pt-1">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Auto, moto, scooter, utilitaire : identification exacte avant commande.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Neuf ou occasion : mécanique, carrosserie, moteurs, boîtes, détail ou gros.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Réparation ABS, mécatronique et clonage de calculateurs ; pose à domicile sur la MEL.</span>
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
                'Bonjour WAM Auto, je cherche une pièce pour mon véhicule. Plaque : '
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

        {/* Colonne formulaire */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="p-8 rounded-2xl bg-neutral-950 border border-emerald-500/30 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-white">Demande envoyée !</h3>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
                Merci <strong className="text-white">{form.fullName}</strong>. WAM Auto identifie votre véhicule{' '}
                <span className="font-mono text-amber-400">{formatPlate(form.plate)}</span> et vous envoie un devis pour{' '}
                <strong className="text-amber-300">{form.partWanted}</strong> par email ou au{' '}
                <span className="font-mono text-amber-400">{form.phone}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm(EMPTY_FORM);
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
              {formError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Type de véhicule */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-neutral-300 block">Type de véhicule</span>
                <div className="flex flex-wrap gap-1.5">
                  {VEHICLE_TYPES.map((vt) => (
                    <button
                      key={vt}
                      type="button"
                      onClick={() => setForm({ ...form, vehicleType: vt })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        form.vehicleType === vt
                          ? 'bg-amber-400 border-amber-400 text-neutral-950 font-bold'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white'
                      }`}
                    >
                      {vt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Plaque */}
              <div className="space-y-1.5">
                <label htmlFor="part-plate" className="text-xs font-bold text-neutral-300">
                  Plaque d’immatriculation *
                </label>
                <input
                  id="part-plate"
                  type="text"
                  required
                  autoComplete="off"
                  placeholder="AB-123-CD"
                  value={form.plate}
                  onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })}
                  onBlur={() => setForm((prev) => ({ ...prev, plate: formatPlate(prev.plate) }))}
                  className="w-full bg-white text-neutral-950 border-2 border-blue-700 rounded-xl px-4 py-3 text-lg font-mono font-bold tracking-widest text-center placeholder-neutral-400 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Véhicule (facultatif) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Marque, modèle, moteur (facultatif)"
                  value={form.vehicle}
                  onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="N° VIN, case E de la carte grise (facultatif)"
                  value={form.vin}
                  onChange={(e) => setForm({ ...form, vin: e.target.value.toUpperCase() })}
                  className={inputClass}
                />
              </div>

              {/* Pièce */}
              <input
                type="text"
                required
                placeholder="Pièce ou réparation * (ex. kit distribution, moteur, boîte, pare-choc, bloc ABS…)"
                value={form.partWanted}
                onChange={(e) => setForm({ ...form, partWanted: e.target.value })}
                className={`w-full ${inputClass}`}
              />

              {/* Pièce seule ou posée */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-amber-400" />
                  Vous souhaitez :
                </span>
                <div className="flex flex-wrap p-1 rounded-xl bg-neutral-900 border border-neutral-800 gap-1">
                  <button
                    type="button"
                    onClick={() => setWithFitting('piece')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      withFitting === 'piece' ? 'bg-amber-400 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    La pièce seule
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithFitting('pose')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      withFitting === 'pose' ? 'bg-amber-400 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Pièce + pose à domicile
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithFitting('reparation')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      withFitting === 'reparation' ? 'bg-amber-400 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    Réparation électronique
                  </button>
                </div>
              </div>

              {/* État de la pièce */}
              {withFitting !== 'reparation' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label htmlFor="part-condition" className="text-xs font-bold text-neutral-300">
                    État souhaité :
                  </label>
                  <select
                    id="part-condition"
                    value={form.condition}
                    onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    className={inputClass}
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Coordonnées */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nom & Prénom *"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className={inputClass}
                />
                <input
                  type="tel"
                  required
                  placeholder="Téléphone *"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={inputClass}
                />
                <input
                  type="email"
                  required
                  placeholder="Email *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClass}
                />
              </div>

              <input
                type="text"
                placeholder="Ville ou code postal"
                value={form.cityPostalCode}
                onChange={(e) => setForm({ ...form, cityPostalCode: e.target.value })}
                className={`w-full ${inputClass}`}
              />

              <textarea
                rows={3}
                placeholder="Précisions (symptômes, référence déjà connue, urgence…)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className={`w-full resize-none ${inputClass}`}
              />

              <p className="text-[11px] text-neutral-500 leading-relaxed">
                Vos informations servent uniquement à vous répondre (voir notre politique de confidentialité). Le devis est gratuit et sans engagement. TVA non applicable, art. 293 B du CGI.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-neutral-950 font-bold text-sm cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? 'Envoi en cours…' : 'Recevoir mon devis gratuit'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
