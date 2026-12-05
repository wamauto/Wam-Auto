import React, { useState } from 'react';
import { ToolProduct } from '../../types';
import {
  CheckCircle2,
  Eye,
  FileText,
  Package,
  Plus,
  Check,
  ShoppingCart,
  Truck,
  Gift,
  TreePine,
} from 'lucide-react';
import { FestiveCornerOrnament, FestiveGarlandBar } from '../FestiveDecor';
import { PackVisual } from './PackVisual';
import { pageToPath } from '../../utils/seoManager';
import { isGtaPromoPackId } from '../../data/gtaPromo';
import {
  PALLET_SHIPPING_NOTE,
  calculateShippingFromProductWeight,
} from '../../utils/shippingCalculator';

const handleProductImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = '/img/placeholder.svg';
};

interface ToolPacksSectionProps {
  packs: ToolProduct[];
  justAddedId: string | null;
  onViewProduct: (product: ToolProduct, imageIdx?: number) => void;
  onAddToCart: (product: ToolProduct, qty?: number) => void;
  onOpenProductCart: (product: ToolProduct) => void;
  formatEuro: (value: number) => string;
}

export const ToolPacksSection: React.FC<ToolPacksSectionProps> = ({
  packs,
  justAddedId,
  onViewProduct,
  onAddToCart,
  onOpenProductCart,
  formatEuro,
}) => {
  const [showAllPacks, setShowAllPacks] = useState(false);

  if (packs.length === 0) return null;

  const displayedPacks = showAllPacks ? packs : packs.slice(0, 4);

  return (
    <section id="packs-lots" className="scroll-mt-24 space-y-5 relative">
      {/* Section Header */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#140c0f] via-neutral-900/95 to-[#0c1512] border border-amber-400/35 p-5 sm:p-6 pt-7 overflow-hidden flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <FestiveGarlandBar className="absolute top-0 left-0 right-0 opacity-90" />
        <FestiveCornerOrnament className="absolute top-0 right-0 w-44 h-28 opacity-90" />
        <div className="space-y-1.5 relative z-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-400">
            <TreePine className="w-4 h-4 text-emerald-400 shrink-0" />
            <Gift className="w-4 h-4 text-red-400 shrink-0" />
            <span>Sélection Noël WAM Auto</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span className="text-emerald-400">Point Relais OFFERT dès 150 €*</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span className="text-neutral-200">-5 % dès 300 € d’achat</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight text-balance">
            Packs de Noël &amp; Lots Prêts à l’Emploi
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl">
            {packs.length} ensembles complets pensés pour l’hiver et l’atelier, regroupés à tarif préférentiel jusqu’à <strong className="text-amber-300">69 € d’économie</strong> par rapport à l’achat à l’unité.
          </p>
        </div>

        <span className="text-xs text-neutral-300 font-semibold tabular-nums shrink-0 relative z-10">
          {packs.length} pack{packs.length > 1 ? 's' : ''} de Noël
        </span>
      </div>

      {/* Pack Cards */}
      <div
        className={`grid gap-6 ${
          displayedPacks.length === 1 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
        }`}
      >
        {displayedPacks.map((pack) => {
          const isAdded = justAddedId === pack.id;
          const savings =
            pack.originalPrice && pack.originalPrice > pack.price
              ? Math.round((pack.originalPrice - pack.price) * 100) / 100
              : null;
          const gallery =
            pack.images && pack.images.length > 0
              ? pack.images
              : pack.image
                ? [pack.image]
                : [];
          const showImage = Boolean(pack.image);
          const isNightGaragePack = isGtaPromoPackId(pack.id);

          return (
            <div
              key={pack.id}
              className={
                isNightGaragePack
                  ? 'rounded-3xl p-[2px] bg-gradient-to-br from-[#ff2fb3] via-purple-600 to-[#22e4ff] shadow-[0_0_34px_rgba(255,47,179,0.28)] flex'
                  : 'flex'
              }
            >
              <article
                className={`w-full rounded-[22px] bg-neutral-900/90 overflow-hidden transition-colors grid grid-cols-1 lg:grid-cols-12 items-stretch ${
                  isNightGaragePack
                    ? 'border border-transparent'
                    : 'rounded-3xl border border-amber-400/35 hover:border-amber-400/60'
                }`}
              >
                {/* Left Gallery Showcase */}
                <div
                  onClick={() => onViewProduct(pack, 0)}
                  className={`lg:col-span-5 cursor-pointer flex flex-col justify-between p-4 sm:p-5 relative ${
                    pack.isPack || (showImage && pack.imageFit === 'contain')
                      ? 'bg-white'
                      : 'bg-[#121318]'
                  }`}
                >
                  {isNightGaragePack && (
                    <span className="absolute top-3 left-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#ff2fb3] to-[#2d0b55] border border-[#22e4ff]/70 text-white font-extrabold text-[11px] tracking-wide shadow-[0_0_16px_rgba(255,47,179,0.55)]">
                      🎮 GTA 6 OFFERT
                    </span>
                  )}

                  <div className="flex-1 flex items-center justify-center min-h-[220px] sm:min-h-[260px]">
                    {pack.isPack ? (
                      <div className="w-full max-w-[320px] sm:max-w-[340px] mx-auto">
                        <PackVisual pack={pack} />
                      </div>
                  ) : showImage ? (
                    <img
                      src={pack.image}
                      alt={`${pack.name} - ${pack.brand} Réf. ${pack.sku}`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={handleProductImageError}
                      className={`w-full max-h-[260px] object-center transition-transform duration-300 hover:scale-103 ${
                        pack.imageFit === 'contain' ? 'object-contain' : 'object-cover rounded-xl'
                      }`}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-neutral-400 py-10 text-center">
                      <Package className="w-12 h-12 text-amber-400/80" />
                      <span className="font-mono text-xs text-amber-400">{pack.sku}</span>
                      <span className="text-[11px] text-neutral-500">Photo à venir</span>
                    </div>
                  )}
                </div>

                {((pack.isPack && gallery.length > 0) || (!pack.isPack && gallery.length > 1)) && (
                  <div
                    className="grid grid-cols-4 gap-2 pt-3 mt-3 border-t border-neutral-200/80"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {pack.isPack && (
                      <button
                        type="button"
                        onClick={() => onViewProduct(pack, 0)}
                        aria-label={`Visuel principal du pack ${pack.name}`}
                        className="aspect-square rounded-lg border-2 border-amber-500 p-0.5 bg-white overflow-hidden cursor-pointer transition-colors"
                      >
                        <PackVisual pack={pack} compact />
                      </button>
                    )}
                    {(pack.isPack ? gallery.slice(0, 3) : gallery.slice(0, 4)).map((imgUrl, idx) => (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => onViewProduct(pack, pack.isPack ? idx + 1 : idx)}
                        aria-label={`Aperçu ${idx + 1} de ${pack.name}`}
                        className="aspect-square rounded-lg border border-neutral-200 hover:border-amber-500 p-1 bg-white overflow-hidden cursor-pointer transition-colors"
                      >
                        <img
                          src={imgUrl}
                          alt={`${pack.name} - ${pack.brand} Réf. ${pack.sku} vue ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={handleProductImageError}
                          className="w-full h-full object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Details & Actions */}
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  {/* Unboxed Metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold">
                    <span className="text-amber-400 uppercase tracking-wider">{pack.brand}</span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="font-mono text-neutral-300">{pack.sku}</span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="text-emerald-400">
                      {pack.stockLabel || 'En stock · Offre Pack'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-snug">
                      <a
                        href={pageToPath('outillage', pack.id)}
                        onClick={(e) => {
                          e.preventDefault();
                          onViewProduct(pack, 0);
                        }}
                        className="hover:text-amber-300 transition-colors"
                      >
                        {pack.name}
                      </a>
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                      {pack.shortDesc}
                    </p>
                  </div>

                  {/* Pack Composition Checklist */}
                  <ul className="space-y-1.5 text-xs text-neutral-300 pt-1">
                    {pack.specs.slice(0, isNightGaragePack ? 5 : 4).map((spec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pricing, Shipping & CTAs */}
                <div className="pt-4 border-t border-neutral-800 space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-2.5 flex-wrap">
                        <span className="font-display font-black text-3xl text-amber-400 tabular-nums">
                          {formatEuro(pack.price)}
                        </span>
                        {pack.originalPrice && (
                          <span className="text-sm text-neutral-500 line-through tabular-nums">
                            {formatEuro(pack.originalPrice)}
                          </span>
                        )}
                        {savings !== null && (
                          <span className="text-xs font-bold text-emerald-400 tabular-nums">
                            Économie immédiate : {formatEuro(savings)}
                          </span>
                        )}
                      </div>

                      {(() => {
                        const packWeightShipping =
                          typeof pack.weightKg === 'number' && pack.weightKg > 0
                            ? calculateShippingFromProductWeight(pack.weightKg, Boolean(pack.isPack))
                            : null;
                        const packRelayPrice = packWeightShipping
                          ? packWeightShipping.relayPrice
                          : pack.shippingRelayPrice;
                        const packHomePrice = packWeightShipping
                          ? packWeightShipping.homePrice
                          : pack.shippingHomePrice;

                        return (
                          <p className="text-[11px] text-neutral-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>Main propre MEL : 0 €</span>
                            {packRelayPrice !== undefined ? (
                              <>
                                <span aria-hidden="true" className="text-neutral-600">·</span>
                                <span>
                                  Point Relais :{' '}
                                  {packRelayPrice === 0 || pack.price >= 150 ? (
                                    <strong className="text-emerald-400">OFFERT (≥ 150 €*)</strong>
                                  ) : (
                                    <strong className="text-neutral-200 tabular-nums">
                                      {formatEuro(packRelayPrice)}
                                    </strong>
                                  )}
                                </span>
                              </>
                            ) : packWeightShipping?.isHeavyParcel && packHomePrice !== undefined ? (
                              <>
                                <span aria-hidden="true" className="text-neutral-600">·</span>
                                <span>
                                  {(packWeightShipping.parcelCount ?? 1) > 1
                                    ? `Livraison à domicile en plusieurs colis (transporteur · ${packWeightShipping.parcelCount} colis)`
                                    : 'Livraison à domicile (transporteur Boxtal)'}{' '}
                                  :{' '}
                                  <strong className="text-neutral-200 tabular-nums">
                                    {formatEuro(packHomePrice)}
                                  </strong>
                                </span>
                              </>
                            ) : (
                              (packWeightShipping?.isPallet || pack.shippingNote) && (
                                <>
                                  <span aria-hidden="true" className="text-neutral-600">·</span>
                                  <span className="text-neutral-300">
                                    {packWeightShipping?.isPallet
                                      ? PALLET_SHIPPING_NOTE
                                      : 'Palette sur devis sous 24 h'}
                                  </span>
                                </>
                              )
                            )}
                            {packRelayPrice !== undefined && packHomePrice !== undefined && (
                              <>
                                <span aria-hidden="true" className="text-neutral-600">·</span>
                                <span>
                                  Domicile :{' '}
                                  <strong className="text-neutral-200 tabular-nums">
                                    {formatEuro(packHomePrice)}
                                  </strong>
                                </span>
                              </>
                            )}
                          </p>
                        );
                      })()}
                    </div>

                    {pack.weightKg !== undefined && (
                      <span className="text-xs text-neutral-400">
                        Poids :{' '}
                        <strong className="text-neutral-200">
                          {pack.weightKg.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} kg
                        </strong>
                      </span>
                    )}
                    {pack.warranty && (
                      <span className="text-xs text-neutral-400">
                        Garantie <strong className="text-neutral-200">{pack.warranty}</strong>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onAddToCart(pack, 1)}
                      className={`flex-1 min-w-[170px] py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                        isAdded
                          ? 'bg-emerald-500 text-neutral-950'
                          : 'bg-amber-400 hover:bg-amber-300 text-neutral-950'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4 stroke-[2.5]" />
                          <span>Pack ajouté</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                          <span>Ajouter le pack ({formatEuro(pack.price)})</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenProductCart(pack)}
                      className="py-3 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-amber-400/40 hover:border-amber-400 text-xs font-semibold text-amber-300 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingCart className="w-4 h-4 text-amber-400" />
                      <span>Mon panier</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onViewProduct(pack, 0)}
                      className="py-3 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold text-neutral-200 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {pack.documents && pack.documents.length > 0 ? (
                        <FileText className="w-4 h-4 text-neutral-400" />
                      ) : (
                        <Eye className="w-4 h-4 text-neutral-400" />
                      )}
                      <span>
                        Détails{pack.documents && pack.documents.length > 0 ? ` (${pack.documents.length} PDF)` : ''}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
            </div>
          );
        })}
      </div>

      {packs.length > 4 && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowAllPacks((prev) => !prev)}
            className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-amber-400/40 text-xs font-semibold text-amber-300 cursor-pointer transition-colors"
          >
            {showAllPacks
              ? 'Masquer'
              : `Voir tous les packs (${packs.length})`}
          </button>
        </div>
      )}
    </section>
  );
};
