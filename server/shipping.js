export const PACKAGING_MULTIPLIER = 1.1; // +10 % pour l'emballage
export const PARCEL_MAX_WEIGHT_KG = 30;
export const FREE_RELAY_THRESHOLD_EUR = 150;
export const CHRISTMAS_DISCOUNT_THRESHOLD_EUR = 300;

export const PALLET_SHIPPING_NOTE =
  'Transporteur sur palette avec hayon, sur devis selon la ville';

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
      isPallet: false,
      rawRelayShippingCost: null,
      relayShippingCost: null,
      homeShippingCost: null,
      qualifiesFreeRelay: false,
      remainingForFreeRelay,
    };
  }

  const hasExplicitPalletItem = cart.some(
    (item) =>
      item.product.shippingRelayPrice === undefined &&
      item.product.shippingHomePrice === undefined &&
      Boolean(item.product.shippingNote && item.product.shippingNote.toLowerCase().includes('palette'))
  );

  const allHaveWeight = cart.every(
    (item) => typeof item.product.weightKg === 'number' && item.product.weightKg > 0
  );

  if (allHaveWeight) {
    const totalProductWeightKg = roundWeightKg(
      cart.reduce((sum, item) => sum + item.product.weightKg * item.quantity, 0)
    );
    const totalPackedWeightKg = roundWeightKg(totalProductWeightKg * PACKAGING_MULTIPLIER);
    const tier = hasExplicitPalletItem
      ? null
      : calculateShippingFromPackedWeight(totalPackedWeightKg);

    if (!tier) {
      return {
        totalProductWeightKg,
        totalPackedWeightKg,
        isPallet: true,
        rawRelayShippingCost: null,
        relayShippingCost: null,
        homeShippingCost: null,
        qualifiesFreeRelay: false,
        remainingForFreeRelay,
      };
    }

    const qualifiesFreeRelay = cartSubtotal >= freeRelayThreshold;
    return {
      totalProductWeightKg,
      totalPackedWeightKg,
      isPallet: false,
      tierLabel: tier.label,
      rawRelayShippingCost: tier.relayPrice,
      relayShippingCost: qualifiesFreeRelay ? 0 : tier.relayPrice,
      homeShippingCost: tier.homePrice,
      qualifiesFreeRelay,
      remainingForFreeRelay,
    };
  }

  // Fallback si un produit personnalisé n'a pas encore de poids renseigné
  const allHaveRelay = cart.every((i) => typeof i.product.shippingRelayPrice === 'number');
  const allHaveHome = cart.every((i) => typeof i.product.shippingHomePrice === 'number');
  const rawRelayShippingCost = allHaveRelay
    ? Math.max(...cart.map((i) => i.product.shippingRelayPrice))
    : null;
  const homeShippingCost = allHaveHome
    ? Math.max(...cart.map((i) => i.product.shippingHomePrice))
    : null;
  const qualifiesFreeRelay =
    rawRelayShippingCost !== null && cartSubtotal >= freeRelayThreshold;

  return {
    totalProductWeightKg: null,
    totalPackedWeightKg: null,
    isPallet: rawRelayShippingCost === null && homeShippingCost === null,
    rawRelayShippingCost,
    relayShippingCost:
      rawRelayShippingCost === null ? null : qualifiesFreeRelay ? 0 : rawRelayShippingCost,
    homeShippingCost,
    qualifiesFreeRelay,
    remainingForFreeRelay,
  };
}
