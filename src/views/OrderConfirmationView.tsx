import React, { useEffect, useRef, useState } from 'react';
import { PageView } from '../types';
import { COMPANY_INFO } from '../data/servicesData';
import { trackEvent } from '../utils/analytics';
import { CheckCircle2, Phone, ShoppingBag, ArrowLeft, Loader2, Info, MapPin, Truck } from 'lucide-react';

interface OrderConfirmationViewProps {
  onNavigate: (page: PageView) => void;
  onClearCart: () => void;
}

interface SessionLookupResponse {
  status?: string;
  amount_total?: number | null;
  customer_email?: string | null;
  delivery_mode?: string | null;
  parcel_count?: number | null;
  mondial_relay_parcels?: number | null;
  packed_weight_kg?: number | null;
  cocolis?: boolean;
  cocolis_weight_kg?: number | null;
  relay_point?: string | null;
  gta_gift?: string | null;
  error?: string;
}

const formatEuroFromCents = (cents: number): string => {
  const euros = Math.round(cents) / 100;
  return `${euros.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;
};

export const OrderConfirmationView: React.FC<OrderConfirmationViewProps> = ({
  onNavigate,
  onClearCart,
}) => {
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState<SessionLookupResponse | null>(null);
  const handledCompleteRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id')?.trim();

    if (!sessionId) {
      setLoading(false);
      setSessionData(null);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/checkout-session/${encodeURIComponent(sessionId)}`);
        const data: SessionLookupResponse = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setSessionData(null);
        } else {
          setSessionData(data);
          if (data.status === 'complete' && !handledCompleteRef.current) {
            handledCompleteRef.current = true;
            onClearCart();
            const valueEur =
              typeof data.amount_total === 'number' ? Math.round(data.amount_total) / 100 : 0;
            trackEvent('purchase_completed', { value: valueEur });
          }
        }
      } catch {
        if (!cancelled) {
          setSessionData(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [onClearCart]);

  const isComplete = sessionData?.status === 'complete';
  const formattedTotal =
    typeof sessionData?.amount_total === 'number'
      ? formatEuroFromCents(sessionData.amount_total)
      : '';

  const mrParcelsCount =
    typeof sessionData?.mondial_relay_parcels === 'number'
      ? sessionData.mondial_relay_parcels
      : sessionData?.parcel_count ?? null;

  return (
    <div className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto">
      <div className="rounded-3xl border border-neutral-800 bg-neutral-900/70 p-8 sm:p-10 text-center space-y-6 shadow-2xl">
        {loading ? (
          <div className="py-10 space-y-4">
            <Loader2 className="w-10 h-10 text-amber-400 animate-spin mx-auto" />
            <h1 className="font-display font-bold text-xl text-white">
              Vérification de votre paiement en cours…
            </h1>
            <p className="text-xs text-neutral-400">
              Merci de patienter quelques instants pendant la confirmation Stripe.
            </p>
          </div>
        ) : isComplete ? (
          <>
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-3">
              <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 block">
                Commande confirmée
              </span>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                Merci ! Paiement reçu{formattedTotal ? ` (${formattedTotal})` : ''}.
              </h1>
              <p className="text-sm text-neutral-300 leading-relaxed max-w-lg mx-auto">
                Nous vous contactons sous 24 h pour la remise / l&apos;expédition.
              </p>
              {sessionData?.customer_email && (
                <p className="text-xs text-neutral-400">
                  Un justificatif de paiement a été envoyé à{' '}
                  <strong className="text-neutral-200">{sessionData.customer_email}</strong>.
                </p>
              )}

              {(sessionData?.delivery_mode ||
                sessionData?.relay_point ||
                sessionData?.cocolis ||
                sessionData?.gta_gift) && (
                <div className="mt-4 p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 text-left space-y-2 max-w-md mx-auto">
                  {sessionData?.delivery_mode && (
                    <p className="text-xs text-neutral-300 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        Livraison :{' '}
                        <strong className="text-white">
                          {sessionData.delivery_mode === 'relay'
                            ? `Point Relais · Mondial Relay${mrParcelsCount && mrParcelsCount > 1 ? ` (${mrParcelsCount} colis)` : ''}`
                            : sessionData.delivery_mode === 'relay_cocolis'
                              ? `Point Relais Mondial Relay${mrParcelsCount ? ` (${mrParcelsCount} colis)` : ''} + Cocolis`
                              : sessionData.delivery_mode === 'home_cocolis'
                                ? mrParcelsCount && mrParcelsCount > 0
                                  ? `Domicile Mondial Relay (${mrParcelsCount} colis) + Cocolis`
                                  : 'Livraison via Cocolis'
                                : sessionData.delivery_mode === 'pickup'
                                  ? 'Main propre (Métropole Lilloise)'
                                  : sessionData.delivery_mode}
                        </strong>
                      </span>
                    </p>
                  )}
                  {sessionData?.cocolis && (
                    <p className="text-xs text-amber-200 flex items-start gap-2">
                      <Truck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-amber-300">
                          Livraison Cocolis des articles lourds : devis sous 24 h par email
                        </strong>
                        {typeof sessionData.cocolis_weight_kg === 'number' &&
                          sessionData.cocolis_weight_kg > 0 && (
                            <span className="text-neutral-300">
                              {' '}
                              ({sessionData.cocolis_weight_kg.toLocaleString('fr-FR', {
                                maximumFractionDigits: 2,
                              })}{' '}
                              kg emballés)
                            </span>
                          )}
                      </span>
                    </p>
                  )}
                  {sessionData?.relay_point && (
                    <p className="text-xs text-emerald-300 flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="block text-emerald-200">Point Relais choisi :</strong>
                        <span className="text-neutral-200">{sessionData.relay_point}</span>
                      </span>
                    </p>
                  )}
                  {sessionData?.gta_gift && (
                    <p className="text-xs text-purple-200 font-semibold">
                      🎮 Cadeau inclus : GTA 6 offert ({sessionData.gta_gift})
                    </p>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-2xl bg-amber-400/15 border border-amber-400/35 text-amber-400 flex items-center justify-center mx-auto">
              <Info className="w-8 h-8" />
            </div>
            <div className="space-y-3">
              <span className="text-xs uppercase font-bold tracking-widest text-amber-400 block">
                Suivi de commande
              </span>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                Statut du paiement non confirmé
              </h1>
              <p className="text-sm text-neutral-300 leading-relaxed max-w-lg mx-auto">
                Nous n&apos;avons pas pu confirmer la finalisation du paiement pour cette session. Si un débit a eu lieu ou si vous avez une question, contactez directement WAM Auto par téléphone.
              </p>
            </div>
          </>
        )}

        <div className="pt-4 border-t border-neutral-800 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`tel:${COMPANY_INFO.phone}`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold text-white transition-colors"
          >
            <Phone className="w-4 h-4 text-amber-400" />
            <span className="tabular-nums">{COMPANY_INFO.phoneFormatted}</span>
          </a>

          <button
            type="button"
            onClick={() => {
              onNavigate('outillage');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Retour à la boutique outillage</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold text-neutral-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Accueil</span>
          </button>
        </div>
      </div>
    </div>
  );
};
