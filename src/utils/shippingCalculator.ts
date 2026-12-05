import { ToolCartItem } from '../types';

export const PACKAGING_MULTIPLIER = 1.1; // +10 % pour l'emballage
export const PARCEL_MAX_WEIGHT_KG = 30;
export const HEAVY_PARCEL_MAX_WEIGHT_KG = 98;
export const FREE_RELAY_THRESHOLD_EUR = 150;
export const CHRISTMAS_DISCOUNT_THRESHOLD_EUR = 300;

export const PALLET_SHIPPING_NOTE =
  'Au-delà de 98 kg : palette sur devis sous 24 h';

export interface ShippingTier {
  maxKg: number;
  label: string;
  relayPrice: number;
  homePrice: number;
}

export const PARCEL_SHIPPING_TIERS: ShippingTier[] = [
  { maxKg: 1, label: '0 – 1 kg', relayPrice: 4.51, homePrice: 9.48 },
  { maxKg: 2, label: '1 – 2 kg', relayPrice: 6.32, homePrice: 10.96 },
  { maxKg: 4, label: '2 – 4 kg', relayPrice: 6.71, homePrice: 16.34 },
  { maxKg: 5, label: '4 – 5 kg', relayPrice: 13.36, homePrice: 16.34 },
  { maxKg: 10, label: '5 – 10 kg', relayPrice: 13.36, homePrice: 24.99 },
  { maxKg: 15, label: '10 – 15 kg', relayPrice: 20.96, homePrice: 31.49 },
  { maxKg: 25, label: '15 – 25 kg', relayPrice: 20.96, homePrice: 42.99 },
  { maxKg: 30, label: '25 – 30 kg', relayPrice: 23.99, homePrice: 42.99 },
];

export interface HeavyShippingTier {
  minExclusiveKg: number;
  maxKg: number;
  label: string;
  price: number;
}

export const HEAVY_PARCEL_TIERS: HeavyShippingTier[] = [
  { minExclusiveKg: 30, maxKg: 50, label: '30 – 50 kg', price: 49.9 },
  { minExclusiveKg: 50, maxKg: 70, label: '50 – 70 kg', price: 69.9 },
  { minExclusiveKg: 70, maxKg: 98, label: '70 – 98 kg', price: 89.9 },
];

export interface ParcelCalculationResult {
  productWeightKg: number;
  packedWeightKg: number;
  isHeavyParcel: boolean;
  isPallet: boolean;
  tierLabel?: string;
  relayPrice?: number;
  homePrice?: number;
  shippingNote: string;
}

export function roundWeightKg(kg: number): number {
  return Math.round(kg * 100) / 100;
}

export function formatWeightKg(kg: number): string {
  const rounded = roundWeightKg(kg);
  if (rounded > 0 && rounded < 1) {
    return `${Math.round(rounded * 1000)} g`;
  }
  return `${rounded.toLocaleString('fr-FR', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 1,
    maximumFractionDigits: 2,
  })} kg`;
}

export function calculateShippingFromPackedWeight(packedKg: number): ShippingTier | null {
  const roundedPacked = roundWeightKg(packedKg);
  if (roundedPacked > PARCEL_MAX_WEIGHT_KG) {
    return null;
  }
  for (const tier of PARCEL_SHIPPING_TIERS) {
    if (roundedPacked <= tier.maxKg) {
      return tier;
    }
  }
  return null;
}

export function calculateHeavyShippingFromPackedWeight(
  packedKg: number
): HeavyShippingTier | null {
  const roundedPacked = roundWeightKg(packedKg);
  if (
    roundedPacked <= PARCEL_MAX_WEIGHT_KG ||
    roundedPacked > HEAVY_PARCEL_MAX_WEIGHT_KG
  ) {
    return null;
  }
  for (const tier of HEAVY_PARCEL_TIERS) {
    if (roundedPacked <= tier.maxKg) {
      return tier;
    }
  }
  return null;
}

export function calculateShippingFromProductWeight(
  productWeightKg: number
): ParcelCalculationResult {
  const packedWeightKg = roundWeightKg(productWeightKg * PACKAGING_MULTIPLIER);
  const tier = calculateShippingFromPackedWeight(packedWeightKg);

  if (tier) {
    return {
      productWeightKg: roundWeightKg(productWeightKg),
      packedWeightKg,
      isHeavyParcel: false,
      isPallet: false,
      tierLabel: tier.label,
      relayPrice: tier.relayPrice,
      homePrice: tier.homePrice,
      shippingNote: `Point Relais ${tier.relayPrice.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
      })} € · Domicile ${tier.homePrice.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
      })} € (poids emballé ~${formatWeightKg(packedWeightKg)})`,
    };
  }

  const heavyTier = calculateHeavyShippingFromPackedWeight(packedWeightKg);
  if (heavyTier) {
    return {
      productWeightKg: roundWeightKg(productWeightKg),
      packedWeightKg,
      isHeavyParcel: true,
      isPallet: false,
      tierLabel: heavyTier.label,
      homePrice: heavyTier.price,
      shippingNote: `Domicile par transporteur (Boxtal) ${heavyTier.price.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
      })} € (poids emballé ~${formatWeightKg(packedWeightKg)})`,
    };
  }

  return {
    productWeightKg: roundWeightKg(productWeightKg),
    packedWeightKg,
    isHeavyParcel: false,
    isPallet: true,
    shippingNote: PALLET_SHIPPING_NOTE,
  };
}

export interface CartShippingResult {
  totalProductWeightKg: number | null;
  totalPackedWeightKg: number | null;
  isHeavyParcel: boolean;
  isPallet: boolean;
  tierLabel?: string;
  rawRelayShippingCost: number | null;
  relayShippingCost: number | null;
  homeShippingCost: number | null;
  heavyShippingCost: number | null;
  qualifiesFreeRelay: boolean;
  remainingForFreeRelay: number;
}

export function calculateCartShipping(
  cart: ToolCartItem[],
  cartSubtotal: number,
  freeRelayThreshold = FREE_RELAY_THRESHOLD_EUR
): CartShippingResult {
  const remainingForFreeRelay = Math.max(
    0,
    Math.round((freeRelayThreshold - cartSubtotal) * 100) / 100
  );

  if (cart.length === 0) {
    return {
      totalProductWeightKg: 0,
      totalPackedWeightKg: 0,
      isHeavyParcel: false,
      isPallet: false,
      rawRelayShippingCost: null,
      relayShippingCost: null,
      homeShippingCost: null,
      heavyShippingCost: null,
      qualifiesFreeRelay: false,
      remainingForFreeRelay,
    };
  }

  const allHaveWeight = cart.every(
    (item) => typeof item.product.weightKg === 'number' && item.product.weightKg > 0
  );

  // Known weight always takes precedence over any static shippingNote mentioning "palette"
  if (allHaveWeight) {
    const totalProductWeightKg = roundWeightKg(
      cart.reduce((sum, item) => sum + (item.product.weightKg as number) * item.quantity, 0)
    );
    const totalPackedWeightKg = roundWeightKg(totalProductWeightKg * PACKAGING_MULTIPLIER);
    const tier = calculateShippingFromPackedWeight(totalPackedWeightKg);

    if (tier) {
      const qualifiesFreeRelay = cartSubtotal >= freeRelayThreshold;
      return {
        totalProductWeightKg,
        totalPackedWeightKg,
        isHeavyParcel: false,
        isPallet: false,
        tierLabel: tier.label,
        rawRelayShippingCost: tier.relayPrice,
        relayShippingCost: qualifiesFreeRelay ? 0 : tier.relayPrice,
        homeShippingCost: tier.homePrice,
        heavyShippingCost: null,
        qualifiesFreeRelay,
        remainingForFreeRelay,
      };
    }

    const heavyTier = calculateHeavyShippingFromPackedWeight(totalPackedWeightKg);
    if (heavyTier) {
      return {
        totalProductWeightKg,
        totalPackedWeightKg,
        isHeavyParcel: true,
        isPallet: false,
        tierLabel: heavyTier.label,
        rawRelayShippingCost: null,
        relayShippingCost: null,
        homeShippingCost: null,
        heavyShippingCost: heavyTier.price,
        qualifiesFreeRelay: false,
        remainingForFreeRelay,
      };
    }

    return {
      totalProductWeightKg,
      totalPackedWeightKg,
      isHeavyParcel: false,
      isPallet: true,
      rawRelayShippingCost: null,
      relayShippingCost: null,
      homeShippingCost: null,
      heavyShippingCost: null,
      qualifiesFreeRelay: false,
      remainingForFreeRelay,
    };
  }

  // Fallback only when at least one item has an unknown weight
  const hasUnknownWeightPalletItem = cart.some(
    (item) =>
      !(typeof item.product.weightKg === 'number' && item.product.weightKg > 0) &&
      item.product.shippingRelayPrice === undefined &&
      item.product.shippingHomePrice === undefined &&
      Boolean(item.product.shippingNote?.toLowerCase().includes('palette'))
  );

  if (hasUnknownWeightPalletItem) {
    return {
      totalProductWeightKg: null,
      totalPackedWeightKg: null,
      isHeavyParcel: false,
      isPallet: true,
      rawRelayShippingCost: null,
      relayShippingCost: null,
      homeShippingCost: null,
      heavyShippingCost: null,
      qualifiesFreeRelay: false,
      remainingForFreeRelay,
    };
  }

  const allHaveRelay = cart.every((i) => typeof i.product.shippingRelayPrice === 'number');
  const allHaveHome = cart.every((i) => typeof i.product.shippingHomePrice === 'number');
  const rawRelayShippingCost = allHaveRelay
    ? Math.max(...cart.map((i) => i.product.shippingRelayPrice as number))
    : null;
  const homeShippingCost = allHaveHome
    ? Math.max(...cart.map((i) => i.product.shippingHomePrice as number))
    : null;
  const qualifiesFreeRelay =
    rawRelayShippingCost !== null && cartSubtotal >= freeRelayThreshold;

  return {
    totalProductWeightKg: null,
    totalPackedWeightKg: null,
    isHeavyParcel: false,
    isPallet: rawRelayShippingCost === null && homeShippingCost === null,
    rawRelayShippingCost,
    relayShippingCost:
      rawRelayShippingCost === null ? null : qualifiesFreeRelay ? 0 : rawRelayShippingCost,
    homeShippingCost,
    heavyShippingCost: null,
    qualifiesFreeRelay,
    remainingForFreeRelay,
  };
}
