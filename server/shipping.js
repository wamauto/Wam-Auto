export const PACKAGING_MULTIPLIER = 1.1; // +10 % pour l'emballage
export const PARCEL_MAX_WEIGHT_KG = 30;
export const HEAVY_PARCEL_MAX_WEIGHT_KG = 65;
export const FREE_RELAY_THRESHOLD_EUR = 150;
export const CHRISTMAS_DISCOUNT_THRESHOLD_EUR = 300;

export const PALLET_SHIPPING_NOTE =
  'Au-delà de 65 kg : palette sur devis sous 24 h';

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

export const HEAVY_PARCEL_TIERS = [
  { minExclusiveKg: 30, maxKg: 40, label: '30 – 40 kg', price: 84.9 },
  { minExclusiveKg: 40, maxKg: 50, label: '40 – 50 kg', price: 93.9 },
  { minExclusiveKg: 50, maxKg: 60, label: '50 – 60 kg', price: 101.9 },
  { minExclusiveKg: 60, maxKg: 65, label: '60 – 65 kg', price: 106.9 },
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

export function calculateHeavyShippingFromPackedWeight(packedKg) {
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

export function calculateMultiHeavyShippingFromPackedWeight(totalPackedKg) {
  const roundedPacked = roundWeightKg(totalPackedKg);
  if (roundedPacked <= PARCEL_MAX_WEIGHT_KG) {
    return null;
  }
  const parcelCount = Math.ceil(roundedPacked / HEAVY_PARCEL_MAX_WEIGHT_KG);
  const perParcelPackedWeightKg = roundWeightKg(roundedPacked / parcelCount);
  const tier = calculateHeavyShippingFromPackedWeight(perParcelPackedWeightKg);
  if (!tier) {
    return null;
  }
  const totalPrice = Math.round(parcelCount * tier.price * 100) / 100;
  return {
    parcelCount,
    perParcelPackedWeightKg,
    tier,
    totalPrice,
  };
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
      isHeavyParcel: false,
      isPallet: false,
      rawRelayShippingCost: null,
      relayShippingCost: null,
      homeShippingCost: null,
      heavyShippingCost: null,
      heavyParcelCount: 0,
      heavyPerParcelPackedWeightKg: null,
      qualifiesFreeRelay: false,
      remainingForFreeRelay,
    };
  }

  const allHaveWeight = cart.every(
    (item) => typeof item.product.weightKg === 'number' && item.product.weightKg > 0
  );

  // An indivisible non-pack item whose single packed weight exceeds 65 kg forces pallet delivery
  const hasIndivisiblePalletItem = cart.some(
    (item) =>
      !item.product.isPack &&
      typeof item.product.weightKg === 'number' &&
      item.product.weightKg > 0 &&
      roundWeightKg(item.product.weightKg * PACKAGING_MULTIPLIER) >
        HEAVY_PARCEL_MAX_WEIGHT_KG
  );

  if (hasIndivisiblePalletItem) {
    const totalProductWeightKg = allHaveWeight
      ? roundWeightKg(
          cart.reduce((sum, item) => sum + item.product.weightKg * item.quantity, 0)
        )
      : null;
    const totalPackedWeightKg =
      totalProductWeightKg !== null
        ? roundWeightKg(totalProductWeightKg * PACKAGING_MULTIPLIER)
        : null;

    return {
      totalProductWeightKg,
      totalPackedWeightKg,
      isHeavyParcel: false,
      isPallet: true,
      rawRelayShippingCost: null,
      relayShippingCost: null,
      homeShippingCost: null,
      heavyShippingCost: null,
      heavyParcelCount: 0,
      heavyPerParcelPackedWeightKg: null,
      qualifiesFreeRelay: false,
      remainingForFreeRelay,
    };
  }

  // Known weight always takes precedence over any static shippingNote mentioning "palette"
  if (allHaveWeight) {
    const totalProductWeightKg = roundWeightKg(
      cart.reduce((sum, item) => sum + item.product.weightKg * item.quantity, 0)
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
        heavyParcelCount: 1,
        heavyPerParcelPackedWeightKg: totalPackedWeightKg,
        qualifiesFreeRelay,
        remainingForFreeRelay,
      };
    }

    const multiHeavy = calculateMultiHeavyShippingFromPackedWeight(totalPackedWeightKg);
    if (multiHeavy) {
      return {
        totalProductWeightKg,
        totalPackedWeightKg,
        isHeavyParcel: true,
        isPallet: false,
        tierLabel: multiHeavy.tier.label,
        rawRelayShippingCost: null,
        relayShippingCost: null,
        homeShippingCost: null,
        heavyShippingCost: multiHeavy.totalPrice,
        heavyParcelCount: multiHeavy.parcelCount,
        heavyPerParcelPackedWeightKg: multiHeavy.perParcelPackedWeightKg,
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
      heavyParcelCount: 0,
      heavyPerParcelPackedWeightKg: null,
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
      Boolean(item.product.shippingNote && item.product.shippingNote.toLowerCase().includes('palette'))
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
      heavyParcelCount: 0,
      heavyPerParcelPackedWeightKg: null,
      qualifiesFreeRelay: false,
      remainingForFreeRelay,
    };
  }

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
    isHeavyParcel: false,
    isPallet: rawRelayShippingCost === null && homeShippingCost === null,
    rawRelayShippingCost,
    relayShippingCost:
      rawRelayShippingCost === null ? null : qualifiesFreeRelay ? 0 : rawRelayShippingCost,
    homeShippingCost,
    heavyShippingCost: null,
    heavyParcelCount: 0,
    heavyPerParcelPackedWeightKg: null,
    qualifiesFreeRelay,
    remainingForFreeRelay,
  };
}
