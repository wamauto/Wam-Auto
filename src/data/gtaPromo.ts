export const GTA_PROMO_PACK_IDS = [
  'pack-night-garage-essentiel-wam',
  'pack-night-garage-wam',
  'pack-night-garage-ultime-wam',
] as const;

export type GtaPromoPackId = (typeof GTA_PROMO_PACK_IDS)[number];

export const GTA_PROMO_END = '31 décembre 2026';
export const GTA_PROMO_STOCK = 10;
export const GTA_PROMO_VALUE_EUR = 79.99;

export const GTA_CONSOLES = ['PS5', 'Xbox Series'] as const;
export type GtaConsoleChoice = (typeof GTA_CONSOLES)[number];

export const isGtaPromoPackId = (id: string): boolean =>
  GTA_PROMO_PACK_IDS.some(
    (packId) => id === packId || id.startsWith(`${packId}__`)
  );

export const GTA_PROMO_LEGAL_NOTICE =
  "Offre valable jusqu'au 31 décembre 2026 ou dans la limite de 10 jeux, uniquement pour l'achat d'un Pack Night Garage (Essentiel, Pro ou Ultime), 1 jeu par commande, non cumulable avec la remise -5 %. Jeu remis en version physique ou code numérique après paiement. GTA VI est une marque de Take-Two Interactive / Rockstar Games ; WAM Auto n'est ni affilié ni partenaire.";
