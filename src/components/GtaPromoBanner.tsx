import React from 'react';
import { Gamepad2, ArrowRight, Sparkles } from 'lucide-react';
import {
  GTA_PROMO_LEGAL_NOTICE,
  GTA_PROMO_STOCK,
  GTA_PROMO_THRESHOLD_EUR,
  GTA_PROMO_VALUE_EUR,
} from '../data/gtaPromo';
import { trackEvent } from '../utils/analytics';

interface GtaPromoBannerProps {
  id?: string;
  location: 'home' | 'outillage';
  onSelectPack: () => void;
  onViewToolsOver500: () => void;
}

export const GtaPromoBanner: React.FC<GtaPromoBannerProps> = ({
  id,
  location,
  onSelectPack,
  onViewToolsOver500,
}) => {
  const formattedValue = GTA_PROMO_VALUE_EUR.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const handlePrimaryClick = () => {
    trackEvent('gta_promo_cta_click', { cta: 'pack_night_garage', location });
    onSelectPack();
  };

  const handleSecondaryClick = () => {
    trackEvent('gta_promo_cta_click', { cta: 'tools_over_500', location });
    onViewToolsOver500();
  };

  return (
    <section
      id={id}
      aria-label="Opération promotionnelle Night Garage GTA 6 offert"
      className="scroll-mt-24 relative rounded-3xl overflow-hidden border border-[#ff2fb3]/55 bg-gradient-to-br from-[#2d0b55] via-[#1a0633] to-[#12031f] shadow-[0_24px_60px_-15px_rgba(255,47,179,0.28)]"
    >
      {/* Night City / Néon 80's Decorative Scenery (Pure CSS & SVG) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Subtle radial-gradient magenta & cyan halos */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 12% 18%, rgba(255, 47, 179, 0.28) 0%, transparent 48%), radial-gradient(circle at 86% 24%, rgba(34, 228, 255, 0.2) 0%, transparent 45%)',
          }}
        />

        {/* Retro 80s segmented sunset */}
        <div className="gta-retro-sun absolute -bottom-6 right-4 sm:right-12 lg:right-16 w-44 h-44 sm:w-64 sm:h-64 rounded-full opacity-55 sm:opacity-80" />

        {/* Palm tree silhouettes */}
        <svg
          viewBox="0 0 260 220"
          className="absolute bottom-0 right-0 w-52 sm:w-72 h-44 sm:h-60 text-[#0d021c] opacity-90"
          fill="currentColor"
        >
          {/* Main curved trunk */}
          <path d="M192 220 C190 176 196 135 212 94 L220 97 C206 138 202 178 206 220 Z" />
          {/* Secondary leaning trunk */}
          <path d="M132 220 C138 188 144 162 156 136 L162 139 C152 165 147 190 144 220 Z" />
          {/* Palm fronds large */}
          <path d="M214 96 C190 78 164 80 142 96 C167 90 190 92 210 102 Z" />
          <path d="M215 95 C195 66 171 58 148 64 C174 68 195 79 212 99 Z" />
          <path d="M217 95 C215 65 202 45 182 36 C201 53 209 73 214 96 Z" />
          <path d="M217 96 C236 72 250 67 260 72 C246 77 232 87 219 101 Z" />
          <path d="M217 98 C242 93 255 103 260 116 C246 108 232 103 216 103 Z" />
          <path d="M215 100 C226 118 228 136 223 150 C223 132 219 116 212 103 Z" />
          {/* Palm fronds small */}
          <path d="M158 138 C142 126 124 128 110 139 C126 135 142 136 156 142 Z" />
          <path d="M159 137 C148 117 132 111 117 115 C134 119 147 127 158 140 Z" />
          <path d="M161 138 C176 121 190 120 202 127 C188 128 175 133 162 142 Z" />
        </svg>

        {/* Perspective synthwave floor grid */}
        <div className="absolute inset-x-0 bottom-0 h-24 sm:h-28 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#22e4ff]/75 to-transparent" />
          <div className="gta-synth-grid w-full h-full opacity-75" />
        </div>

        {/* Contrast scrim on left for guaranteed AA legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a0633]/80 via-[#1a0633]/45 to-transparent" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 p-5 sm:p-8 lg:p-10 space-y-6">
        <div className="max-w-3xl space-y-4">
          {/* Overline + Stock Counter */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#22e4ff] uppercase tracking-wider font-bold">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Opération Night Garage · jusqu’au 31 décembre</span>
            </span>
            <span aria-hidden="true" className="text-purple-400/50">·</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#ff2fb3]/20 border border-[#ff2fb3]/60 text-[#ff9ce0] font-bold tabular-nums">
              <Gamepad2 className="w-3.5 h-3.5 text-[#22e4ff] shrink-0" />
              <span>Plus que {GTA_PROMO_STOCK} jeux</span>
            </span>
          </div>

          {/* Giant Neon Heading (max 2 lines on 375px mobile) */}
          <h2 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.04] text-white uppercase gta-neon-title">
            GTA 6 <span className="text-[#ff6ec7]">OFFERT</span>
          </h2>

          {/* Offer Details */}
          <p className="text-sm sm:text-base text-purple-100 leading-relaxed max-w-2xl">
            Dès <strong className="text-[#22e4ff]">{GTA_PROMO_THRESHOLD_EUR} €</strong> d’achat d’outillage ou avec le{' '}
            <strong className="text-white">Pack Night Garage</strong>
            <span aria-hidden="true" className="mx-1.5 text-purple-300/60">·</span>
            <strong className="text-white">PS5 ou Xbox au choix</strong>
            <span aria-hidden="true" className="mx-1.5 text-purple-300/60">·</span>
            <span className="text-[#ff9e3d] font-bold">Valeur {formattedValue} €</span>
          </p>

          {/* 2 Action CTAs (stacked full-width on 375px mobile) */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handlePrimaryClick}
              className="gta-neon-pulse-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#ff2fb3] via-[#ff4791] to-[#ff6ec7] hover:brightness-110 text-white font-extrabold text-xs sm:text-sm tracking-wide transition-all active:scale-98 cursor-pointer whitespace-nowrap"
            >
              <span>Je veux mon GTA 6</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleSecondaryClick}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#120526]/85 hover:bg-[#22e4ff]/15 border border-[#22e4ff]/75 text-[#22e4ff] font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Voir les outils ≥ {GTA_PROMO_THRESHOLD_EUR} €</span>
            </button>
          </div>
        </div>

        {/* Legal Notice */}
        <p className="text-[11px] text-purple-200/80 leading-relaxed border-t border-white/15 pt-3 max-w-4xl">
          {GTA_PROMO_LEGAL_NOTICE}
        </p>
      </div>
    </section>
  );
};
