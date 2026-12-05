export const PACKAGING_MULTIPLIER = 1.1; // +10 % pour l'emballage
export const PARCEL_MAX_WEIGHT_KG = 30;
export const FREE_RELAY_THRESHOLD_EUR = 150;
export const CHRISTMAS_DISCOUNT_THRESHOLD_EUR = 300;

export const COCOLIS_SHIPPING_NOTE =
  'Livraison via Cocolis (devis sous 24 h) ou retrait';

export const PARCEL_SHIPPING_TIERS = [
  { maxKg: 1, label: '0 – 1 kg', relayPrice: 4.51, homePrice: 9.48 },
  { maxKg: 2, label: '1 – 2 kg', relayPrice: 6.32, homePrice: 10.96 },
  { maxKg: 4, label: '2 – 4 kg', relayPrice: 6.71, homePrice: 16.34 },
  { maxKg: 5, label: '4 – 5 kg', relayPrice: 13.36, homePrice: 16.34 },
  { maxKg: 10, label: '5 – 10 kg', relayPrice: 13.36, homePrice: 24.99 },
  { maxKg: 15, label: '10 – 15 kg', relayPrice: 20.96, homePrice: 31.49 },
  { maxKg: 25, label: '15 – 25 kg', relayPrice: 20.96, homePrice: 42.99 },
  { maxKg: 30, label: '25 – 30 kg', relayPrice: 23.99, homePrice: 42.99 },
];

export function roundWeightKg(kg) {
  return Math.round(kg * 100) / 100;
}

export function calculateShippingFromPackedWeight(packedKg) {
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

export function packMondialRelayParcels(packedWeightsKg) {
  const validWeights = packedWeightsKg
    .filter((w) => typeof w === 'number' && w > 0 && roundWeightKg(w) <= PARCEL_MAX_WEIGHT_KG)
    .map((w) => roundWeightKg(w))
    .sort((a, b) => b - a);

  const bins = [];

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

  const parcels = [];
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

export function resolveProductUnitWeightsKg(product) {
  if (
    Array.isArray(product.componentWeightsKg) &&
    product.componentWeightsKg.length > 0 &&
    product.componentWeightsKg.every((w) => typeof w === 'number' && w > 0)
  ) {
    return product.componentWeightsKg;
  }
  if (typeof product.weightKg === 'number' && product.weightKg > 0) {
    return [product.weightKg];
  }
  return null;
}

export function calculateCartShipping(
  cart,
  cartSubtotal,
  freeRelayThreshold = FREE_RELAY_THRESHOLD_EUR
) {
  const remainingForFreeRelay = Math.max(
    0,
    Math.round((freeRelayThreshold - cartSubtotal) * 100) / 100
  );

  if (!Array.isArray(cart) || cart.length === 0) {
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
  const mrPackedWeights = [];
  const cocolisPackedWeights = [];
  const legacyRelayPrices = [];
  const legacyHomePrices = [];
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
          legacyRelayPrices.push(item.product.shippingRelayPrice);
        }
        if (hasLegacyHome) {
          legacyHomePrices.push(item.product.shippingHomePrice);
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
  const cocolisWeightKg = unknownCocolisCount > 0 ? null : cocolisKnownWeightKg;

  let mondialRelayParcelCount = mrPacking.parcelCount;
  let rawRelayShippingCost =
    mrPacking.parcelCount > 0 ? mrPacking.relaySum : null;
  let homeShippingCost =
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
