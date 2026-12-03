import React from 'react';
import { Package } from 'lucide-react';
import { ToolProduct } from '../../types';
import { getPackComponentItems, PackComponentVisualItem } from '../../data/toolsData';
import { isGtaPromoPackId } from '../../data/gtaPromo';

interface PackVisualProps {
  pack: ToolProduct;
  compact?: boolean;
  className?: string;
}

const getNightGarageTier = (packId: string): 'ESSENTIEL' | 'PRO' | 'ULTIME' | null => {
  if (packId === 'pack-night-garage-essentiel-wam') return 'ESSENTIEL';
  if (packId === 'pack-night-garage-wam') return 'PRO';
  if (packId === 'pack-night-garage-ultime-wam') return 'ULTIME';
  return isGtaPromoPackId(packId) ? 'PRO' : null;
};

const PlusBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-neutral-900 text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-md ring-2 ring-white pointer-events-none select-none z-10 ${className}`}
  >
    +
  </span>
);

const handleTileImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = '/img/placeholder.svg';
};

const TilePhoto: React.FC<{
  item: PackComponentVisualItem;
  packBrand: string;
  compact?: boolean;
  extraCount?: number;
}> = ({ item, packBrand, compact = false, extraCount = 0 }) => {
  return (
    <div
      className={`w-full h-full bg-white flex items-center justify-center overflow-hidden relative ${
        compact
          ? 'rounded p-0.5 border border-neutral-200/80'
          : 'rounded-lg p-1.5 shadow-sm border border-neutral-200/80'
      }`}
    >
      {item.image ? (
        <img
          src={item.image}
          alt={`${item.name} - ${packBrand} Réf. ${item.ref}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={handleTileImageError}
          className="w-full h-full object-contain"
        />
      ) : (
        <Package className="w-5 h-5 text-neutral-400" />
      )}

      {!compact && extraCount > 0 && (
        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-full bg-neutral-900/85 text-white font-bold text-[9px] leading-none shadow">
          +{extraCount}
        </span>
      )}
    </div>
  );
};

export const PackVisual: React.FC<PackVisualProps> = ({
  pack,
  compact = false,
  className = '',
}) => {
  const items = getPackComponentItems(pack);
  const count = items.length;
  const isNightGarage = isGtaPromoPackId(pack.id);
  const nightGarageTier = getNightGarageTier(pack.id);

  const savings =
    pack.originalPrice && pack.originalPrice > pack.price
      ? Math.round((pack.originalPrice - pack.price) * 100) / 100
      : null;

  const formattedSavings =
    savings !== null
      ? savings.toLocaleString('fr-FR', {
          minimumFractionDigits: Number.isInteger(savings) ? 0 : 2,
          maximumFractionDigits: 2,
        })
      : null;

  if (compact) {
    const miniItems = items.slice(0, 4);
    return (
      <div
        className={`aspect-square w-full rounded-md p-[2px] overflow-hidden ${
          isNightGarage
            ? 'bg-gradient-to-br from-[#ff2fb3] via-[#7c3aed] to-[#22e4ff]'
            : 'bg-gradient-to-br from-[#C8102E] via-emerald-600/70 to-[#15803d]'
        } ${className}`}
      >
        <div className="w-full h-full bg-white rounded-[4px] flex flex-col overflow-hidden">
          <div
            className={`h-1.5 w-full shrink-0 ${
              isNightGarage
                ? 'bg-gradient-to-r from-[#5b21b6] via-[#ff2fb3] to-[#4c1d95]'
                : 'bg-[#C8102E]'
            }`}
          />
          <div
            className={`flex-1 min-h-0 p-0.5 grid gap-0.5 bg-white ${
              miniItems.length <= 1
                ? 'grid-cols-1'
                : miniItems.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-2 grid-rows-2'
            }`}
          >
            {miniItems.map((item, idx) => (
              <div
                key={`${item.ref}-${idx}`}
                className={miniItems.length === 3 && idx === 0 ? 'row-span-2' : ''}
              >
                <TilePhoto item={item} packBrand={pack.brand} compact />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const displayedFour = items.slice(0, 4);
  const extraCount = items.length > 4 ? items.length - 4 : 0;

  return (
    <div
      className={`aspect-square w-full rounded-2xl p-[3px] shadow-md overflow-hidden select-none ${
        isNightGarage
          ? 'bg-gradient-to-br from-[#ff2fb3] via-[#7c3aed] to-[#22e4ff]'
          : 'bg-gradient-to-br from-[#C8102E] via-emerald-600/65 to-[#15803d]'
      } ${className}`}
    >
      <div className="w-full h-full bg-white rounded-[13px] flex flex-col justify-between overflow-hidden">
        {/* Top Banner */}
        <div
          className={`text-white font-display font-extrabold text-[10px] sm:text-[11px] uppercase tracking-[0.1em] py-1 sm:py-1.5 px-2.5 shrink-0 flex items-center justify-center gap-1.5 ${
            isNightGarage
              ? 'bg-gradient-to-r from-[#2d0b55] via-[#6d28d9] to-[#a21caf]'
              : 'bg-[#C8102E]'
          }`}
        >
          {isNightGarage ? (
            <>
              <span className="truncate">NIGHT GARAGE · {nightGarageTier}</span>
              <span aria-hidden="true" className="text-pink-200/70">·</span>
              <span className="text-[#22e4ff] whitespace-nowrap shrink-0">🎮 GTA 6</span>
            </>
          ) : (
            <span>PACK NOËL</span>
          )}
        </div>

        {/* Center Product Photos Grid */}
        <div className="flex-1 min-h-0 p-2 sm:p-2.5 bg-gradient-to-b from-white via-neutral-50/40 to-white relative flex items-center justify-center">
          {count === 0 ? (
            <div className="flex flex-col items-center justify-center gap-1.5 text-neutral-400">
              <Package className="w-10 h-10 text-[#C8102E]/70" />
              <span className="font-mono text-[10px] text-neutral-500">{pack.sku}</span>
            </div>
          ) : count === 1 ? (
            <div className="w-full h-full max-w-[82%] max-h-[88%] mx-auto">
              <TilePhoto item={items[0]} packBrand={pack.brand} />
            </div>
          ) : count === 2 ? (
            <div className="w-full h-full grid grid-cols-2 gap-2 relative">
              <TilePhoto item={items[0]} packBrand={pack.brand} />
              <TilePhoto item={items[1]} packBrand={pack.brand} />
              <PlusBadge className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
          ) : count === 3 ? (
            <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-1.5 relative">
              <div className="row-span-2 min-h-0">
                <TilePhoto item={items[0]} packBrand={pack.brand} />
              </div>
              <div className="min-h-0">
                <TilePhoto item={items[1]} packBrand={pack.brand} />
              </div>
              <div className="min-h-0">
                <TilePhoto item={items[2]} packBrand={pack.brand} />
              </div>
              <PlusBadge className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
              <PlusBadge className="absolute left-[75%] top-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
          ) : (
            <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-1.5 relative">
              {displayedFour.map((item, idx) => (
                <div key={`${item.ref}-${idx}`} className="min-h-0">
                  <TilePhoto
                    item={item}
                    packBrand={pack.brand}
                    extraCount={idx === 3 ? extraCount : 0}
                  />
                </div>
              ))}
              <PlusBadge className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
          )}
        </div>

        {/* Bottom Title & Yellow Savings Pill */}
        <div className="px-2.5 pb-2 pt-1 bg-white border-t border-neutral-100 text-center flex flex-col items-center gap-1 shrink-0">
          <p className="font-display font-extrabold text-[11px] sm:text-xs text-neutral-900 leading-tight line-clamp-1">
            {pack.name}
          </p>
          {formattedSavings && (
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#FFC107] text-neutral-950 font-extrabold text-[10px] sm:text-[11px] leading-tight shadow-xs">
              Économisez {formattedSavings} €
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
