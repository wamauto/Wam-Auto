import { ToolCartItem, ToolProduct } from '../types';
import { TOOLS_CATALOG, extractPackRefs, extractProductRef } from '../data/toolsData';

export const PACKAGING_MULTIPLIER = 1.1; // +10 % pour l'emballage
export const PARCEL_MAX_WEIGHT_KG = 30;
export const FREE_RELAY_THRESHOLD_EUR = 150;
export const CHRISTMAS_DISCOUNT_THRESHOLD_EUR = 300;

export const COCOLIS_SHIPPING_NOTE =
  'Livraison via Cocolis (devis sous 24 h) ou retrait';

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

export interface PackedParcel {
  totalPackedKg: number;
  tier: ShippingTier;
}

export interface MondialRelayPackingResult {
  parcels: PackedParcel[];
  parcelCount: number;
  totalPackedKg: number;
  relaySum: number;
  homeSum: number;
}

export interface ParcelCalculationResult {
  productWeightKg: number;
  packedWeightKg: number;
  hasMondialRelay: boolean;
  hasCocolis: boolean;
  mondialRelayParcelCount: number;
  mondialRelayWeightKg: number;
  cocolisWeightKg: number;
  cocolisItemCount: number;
  parcelCount: number;
  tierLabel?: string;
  relayPrice?: number;
  homePrice?: number;
  shippingNote?: string;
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
  if (roundedPacked <= 0 || roundedPacked > PARCEL_MAX_WEIGHT_KG) {
    return null;
  }
  for (const tier of PARCEL_SHIPPING_TIERS) {
    if (roundedPacked <= tier.maxKg) {
      return tier;
    }
  }
  return null;
}

export function packMondialRelayParcels(
  packedWeightsKg: number[]
): MondialRelayPackingResult {
  const validWeights = packedWeightsKg
    .filter((w) => typeof w === 'number' && w > 0 && roundWeightKg(w) <= PARCEL_MAX_WEIGHT_KG)
    .map((w) => roundWeightKg(w))
    .sort((a, b) => b - a);

  const bins: { totalPackedKg: number }[] = [];

  for (const weight of validWeights) {
    let placed = false;
    for (const bin of bins) {
      const nextWeight = roundWeightKg(bin.totalPackedKg + weight);
      if (nextWeight <= PARCEL_MAX_WEIGHT_KG) {
        bin.totalPackedKg = nextWeight;
        placed = true;
        break;
      }
    }
    if (!placed) {
      bins.push({ totalPackedKg: weight });
    }
  }

  const parcels: PackedParcel[] = [];
  for (const bin of bins) {
    const tier = calculateShippingFromPackedWeight(bin.totalPackedKg);
    if (tier) {
      parcels.push({
        totalPackedKg: bin.totalPackedKg,
        tier,
      });
    }
  }

  const relaySum =
    Math.round(parcels.reduce((sum, p) => sum + p.tier.relayPrice, 0) * 100) / 100;
  const homeSum =
    Math.round(parcels.reduce((sum, p) => sum + p.tier.homePrice, 0) * 100) / 100;
  const totalPackedKg = roundWeightKg(
    parcels.reduce((sum, p) => sum + p.totalPackedKg, 0)
  );

  return {
    parcels,
    parcelCount: parcels.length,
    totalPackedKg,
    relaySum,
    homeSum,
  };
}

let cachedSingleWeightMap: Map<string, number> | null = null;

function getSingleProductWeightMap(): Map<string, number> {
  if (cachedSingleWeightMap) return cachedSingleWeightMap;
  const map = new Map<string, number>();
  for (const item of TOOLS_CATALOG) {
    if (!item.isPack && typeof item.weightKg === 'number' && item.weightKg > 0) {
      map.set(extractProductRef(item.sku), item.weightKg);
    }
  }
  cachedSingleWeightMap = map;
  return map;
}

export type WeightResolvableProduct = Pick<
  ToolProduct,
  'sku' | 'isPack' | 'weightKg' | 'componentWeightsKg'
>;

export function resolveProductUnitWeightsKg(
  product: WeightResolvableProduct
): number[] | null {
  if (
    Array.isArray(product.componentWeightsKg) &&
    product.componentWeightsKg.length > 0 &&
    product.componentWeightsKg.every((w) => typeof w === 'number' && w > 0)
  ) {
    return product.componentWeightsKg;
  }

  if (product.isPack && product.sku) {
    const refs = extractPackRefs(product.sku);
    if (refs.length > 0) {
      const weightMap = getSingleProductWeightMap();
      const resolved: number[] = [];
      let allMatched = true;
      for (const ref of refs) {
        const w = weightMap.get(ref);
        if (typeof w !== 'number' || w <= 0) {
          allMatched = false;
          break;
        }
        resolved.push(w);
      }
      if (allMatched && resolved.length > 0) {
        return resolved;
      }
    }
  }

  if (typeof product.weightKg === 'number' && product.weightKg > 0) {
    return [product.weightKg];
  }

  return null;
}

export function calculateShippingFromProductWeight(
  productOrWeight: number | WeightResolvableProduct,
  isPack = false
): ParcelCalculationResult {
  const unitWeights: number[] =
    typeof productOrWeight === 'number'
      ? productOrWeight > 0
        ? [productOrWeight]
        : []
      : resolveProductUnitWeightsKg({
          ...productOrWeight,
          isPack: Boolean(productOrWeight.isPack ?? isPack),
        }) || [];

  const mrPackedWeights: number[] = [];
  const cocolisPackedWeights: number[] = [];
  let productWeightSum = 0;

  for (const unitKg of unitWeights) {
    productWeightSum += unitKg;
    const packedKg = roundWeightKg(unitKg * PACKAGING_MULTIPLIER);
    if (packedKg <= PARCEL_MAX_WEIGHT_KG) {
      mrPackedWeights.push(packedKg);
    } else {
      cocolisPackedWeights.push(packedKg);
    }
  }

  const productWeightKg =
    typeof productOrWeight !== 'number' &&
    typeof productOrWeight.weightKg === 'number' &&
    productOrWeight.weightKg > 0
      ? roundWeightKg(productOrWeight.weightKg)
      : roundWeightKg(productWeightSum);

  const packedWeightKg = roundWeightKg(
    mrPackedWeights.reduce((s, w) => s + w, 0) +
      cocolisPackedWeights.reduce((s, w) => s + w, 0)
  );

  const mrPacking = packMondialRelayParcels(mrPackedWeights);
  const hasMondialRelay = mrPacking.parcelCount > 0;
  const hasCocolis = cocolisPackedWeights.length > 0;
  const cocolisWeightKg = roundWeightKg(
    cocolisPackedWeights.reduce((sum, w) => sum + w, 0)
  );

  return {
    productWeightKg,
    packedWeightKg,
    hasMondialRelay,
    hasCocolis,
    mondialRelayParcelCount: mrPacking.parcelCount,
    mondialRelayWeightKg: mrPacking.totalPackedKg,
    cocolisWeightKg,
    cocolisItemCount: cocolisPackedWeights.length,
    parcelCount: mrPacking.parcelCount,
    tierLabel:
      mrPacking.parcelCount === 1 ? mrPacking.parcels[0].tier.label : undefined,
    relayPrice: hasMondialRelay ? mrPacking.relaySum : undefined,
    homePrice: hasMondialRelay ? mrPacking.homeSum : undefined,
    shippingNote: hasCocolis ? COCOLIS_SHIPPING_NOTE : undefined,
  };
}

export interface CartShippingResult {
  totalProductWeightKg: number | null;
  totalPackedWeightKg: number | null;
  mondialRelayWeightKg: number;
  mondialRelayParcelCount: number;
  mondialRelayParcels: PackedParcel[];
  hasCocolis: boolean;
  cocolisWeightKg: number | null;
  cocolisItemCount: number;
  tierLabel?: string;
  rawRelayShippingCost: number | null;
  relayShippingCost: number | null;
  homeShippingCost: number | null;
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
      mondialRelayWeightKg: 0,
      mondialRelayParcelCount: 0,
      mondialRelayParcels: [],
      hasCocolis: false,
      cocolisWeightKg: 0,
      cocolisItemCount: 0,
      rawRelayShippingCost: null,
      relayShippingCost: null,
      homeShippingCost: null,
      qualifiesFreeRelay: false,
      remainingForFreeRelay,
    };
  }

  let allHaveWeight = true;
  let totalProductWeightKg = 0;
  let totalPackedWeightKg = 0;
  const mrPackedWeights: number[] = [];
  const cocolisPackedWeights: number[] = [];
  const legacyRelayPrices: number[] = [];
  const legacyHomePrices: number[] = [];
  let unknownCocolisCount = 0;

  for (const item of cart) {
    const unitWeights = resolveProductUnitWeightsKg(item.product);
    if (unitWeights && unitWeights.length > 0) {
      for (let q = 0; q < item.quantity; q++) {
        for (const unitKg of unitWeights) {
          totalProductWeightKg += unitKg;
          const packedKg = roundWeightKg(unitKg * PACKAGING_MULTIPLIER);
          totalPackedWeightKg += packedKg;
          if (packedKg <= PARCEL_MAX_WEIGHT_KG) {
            mrPackedWeights.push(packedKg);
          } else {
            cocolisPackedWeights.push(packedKg);
          }
        }
      }
    } else {
      allHaveWeight = false;
      const hasLegacyRelay = typeof item.product.shippingRelayPrice === 'number';
      const hasLegacyHome = typeof item.product.shippingHomePrice === 'number';
      if (hasLegacyRelay || hasLegacyHome) {
        if (hasLegacyRelay) {
          legacyRelayPrices.push(item.product.shippingRelayPrice as number);
        }
        if (hasLegacyHome) {
          legacyHomePrices.push(item.product.shippingHomePrice as number);
        }
      } else {
        unknownCocolisCount += item.quantity;
      }
    }
  }

  const mrPacking = packMondialRelayParcels(mrPackedWeights);
  const cocolisKnownWeightKg = roundWeightKg(
    cocolisPackedWeights.reduce((sum, w) => sum + w, 0)
  );
  const cocolisItemCount = cocolisPackedWeights.length + unknownCocolisCount;
  const hasCocolis = cocolisItemCount > 0;
  const cocolisWeightKg =
    unknownCocolisCount > 0 ? null : cocolisKnownWeightKg;

  let mondialRelayParcelCount = mrPacking.parcelCount;
  let rawRelayShippingCost: number | null =
    mrPacking.parcelCount > 0 ? mrPacking.relaySum : null;
  let homeShippingCost: number | null =
    mrPacking.parcelCount > 0 ? mrPacking.homeSum : null;

  if (legacyRelayPrices.length > 0) {
    const legacyRelayMax = Math.max(...legacyRelayPrices);
    rawRelayShippingCost =
      Math.round(((rawRelayShippingCost ?? 0) + legacyRelayMax) * 100) / 100;
    mondialRelayParcelCount += 1;
  }
  if (legacyHomePrices.length > 0) {
    const legacyHomeMax = Math.max(...legacyHomePrices);
    homeShippingCost =
      Math.round(((homeShippingCost ?? 0) + legacyHomeMax) * 100) / 100;
  }

  const qualifiesFreeRelay =
    rawRelayShippingCost !== null && cartSubtotal >= freeRelayThreshold;
  const relayShippingCost =
    rawRelayShippingCost === null
      ? null
      : qualifiesFreeRelay
        ? 0
        : rawRelayShippingCost;

  return {
    totalProductWeightKg: allHaveWeight ? roundWeightKg(totalProductWeightKg) : null,
    totalPackedWeightKg: allHaveWeight ? roundWeightKg(totalPackedWeightKg) : null,
    mondialRelayWeightKg: mrPacking.totalPackedKg,
    mondialRelayParcelCount,
    mondialRelayParcels: mrPacking.parcels,
    hasCocolis,
    cocolisWeightKg,
    cocolisItemCount,
    tierLabel:
      mrPacking.parcelCount === 1 ? mrPacking.parcels[0].tier.label : undefined,
    rawRelayShippingCost,
    relayShippingCost,
    homeShippingCost,
    qualifiesFreeRelay,
    remainingForFreeRelay,
  };
}
