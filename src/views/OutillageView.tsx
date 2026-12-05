import React, { useState, useMemo, useRef, useEffect } from 'react';
import { PageView, ToolProduct, ToolCartItem, ToolDeliveryMode } from '../types';
import { TOOLS_CATALOG, TOOL_DOMAINS, NOEL_PACKS_CATALOG } from '../data/toolsData';
import { COMPANY_INFO } from '../data/servicesData';
import { trackEvent } from '../utils/analytics';
import { checkMelLocation } from '../utils/melValidation';
import {
  FREE_RELAY_THRESHOLD_EUR,
  CHRISTMAS_DISCOUNT_THRESHOLD_EUR,
  COCOLIS_SHIPPING_NOTE,
  calculateCartShipping,
  calculateShippingFromProductWeight,
  formatWeightKg,
} from '../utils/shippingCalculator';
import outillageHeroImg from '../assets/images/outillage_hero_workshop_1795806868778.jpg';
import {
  Search,
  SlidersHorizontal,
  X,
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Check,
  CheckCircle2,
  Wrench,
  Cpu,
  Gauge,
  Disc,
  BatteryCharging,
  ShieldCheck,
  Truck,
  Phone,
  MessageSquare,
  RotateCcw,
  Send,
  AlertCircle,
  Eye,
  FileText,
  ExternalLink,
  Package,
  ClipboardList,
  Gift,
  Snowflake,
  ArrowRight,
  ArrowLeft,
  Tag,
  TreePine,
  CreditCard,
  Lock,
  Loader2,
} from 'lucide-react';
import { FestiveCornerOrnament, FestiveGarlandBar } from '../components/FestiveDecor';
import { ToolPacksSection } from '../components/outillage/ToolPacksSection';
import { ToolSavSection } from '../components/outillage/ToolSavSection';
import { SpecificToolRequestSection } from '../components/outillage/SpecificToolRequestSection';
import { PackVisual } from '../components/outillage/PackVisual';
import { BoxtalRelayPicker } from '../components/outillage/BoxtalRelayPicker';
import { SelectedRelayPoint, formatRelayPointSummary } from '../data/shippingConfig';
import { GtaPromoBanner } from '../components/GtaPromoBanner';
import {
  GTA_CONSOLES,
  GTA_PROMO_LEGAL_NOTICE,
  GtaConsoleChoice,
  isGtaPromoPackId,
} from '../data/gtaPromo';
import { pageToPath } from '../utils/seoManager';

export type OutillageSortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

interface OutillageViewProps {
  onNavigate: (page: PageView) => void;
  cart?: ToolCartItem[];
  setCart?: React.Dispatch<React.SetStateAction<ToolCartItem[]>>;
  cartOpen?: boolean;
  setCartOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  initialScrollTarget?: string | null;
  onClearScrollTarget?: () => void;
  initialSortBy?: OutillageSortOption | null;
  onClearInitialSortBy?: () => void;
  selectedProductSlug?: string | null;
  onSelectProductSlug?: (slug: string | null) => void;
}

type SortOption = OutillageSortOption;

const formatEuro = (value: number): string => {
  const rounded = Math.round(value * 100) / 100;
  return `${rounded.toLocaleString('fr-FR', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  })} €`;
};

const normalizeSearchText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const buildProductSearchHaystack = (item: ToolProduct): string => {
  const moduleTexts = (item.moduleDetails || []).flatMap((m) => [m.title, ...m.items]);
  const variantTexts = (item.variants || []).flatMap((v) => [
    v.sku,
    v.versionLabel,
    v.topLabel || '',
    v.summary || '',
    ...(v.moduleDetails || []).flatMap((m) => [m.title, ...m.items]),
  ]);

  return normalizeSearchText(
    [
      item.name,
      item.brand,
      item.productType,
      item.domain,
      item.sku,
      item.shortDesc,
      item.longDesc || '',
      item.compatibility || '',
      item.warranty || '',
      ...item.specs,
      ...moduleTexts,
      ...variantTexts,
    ].join(' ')
  );
};

export const OutillageView: React.FC<OutillageViewProps> = ({
  onNavigate,
  cart: externalCart,
  setCart: setExternalCart,
  cartOpen: externalCartOpen,
  setCartOpen: setExternalCartOpen,
  initialScrollTarget,
  onClearScrollTarget,
  initialSortBy,
  onClearInitialSortBy,
  selectedProductSlug = null,
  onSelectProductSlug,
}) => {
  // Search & Multi-Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedProductTypes, setSelectedProductTypes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<
    'all' | 'under-30' | 'under-60' | '50-150' | 'over-150' | 'free-relay-150'
  >('all');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyPacks, setOnlyPacks] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState<number>(24);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [heroSearchOpen, setHeroSearchOpen] = useState(false);
  const [prefillRequestTool, setPrefillRequestTool] = useState<string | null>(null);
  const heroSearchRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!initialSortBy) return;
    setSortBy(initialSortBy);
    onClearInitialSortBy?.();
  }, [initialSortBy, onClearInitialSortBy]);

  useEffect(() => {
    if (!initialScrollTarget) return;
    const timer = window.setTimeout(() => {
      const targetEl = document.getElementById(initialScrollTarget);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      onClearScrollTarget?.();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [initialScrollTarget, onClearScrollTarget]);

  useEffect(() => {
    setVisibleCount(24);
  }, [
    searchQuery,
    selectedDomain,
    selectedBrands,
    selectedProductTypes,
    priceRange,
    onlyInStock,
    onlyPacks,
    sortBy,
  ]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (heroSearchRef.current && !heroSearchRef.current.contains(event.target as Node)) {
        setHeroSearchOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHeroSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Fallback placeholder on broken product images (single swap, no retry loop)
  const handleProductImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.src = '/img/placeholder.svg';
  };

  // Product Detail Modal & Cart Drawer State (uses shared state from App when provided)
  const [activeProduct, setActiveProduct] = useState<ToolProduct | null>(null);
  const [activeModalImageIdx, setActiveModalImageIdx] = useState(0);
  const [modalQty, setModalQty] = useState(1);
  const [selectedVersionId, setSelectedVersionId] = useState<string>('seul');
  const [selectedTopId, setSelectedTopId] = useState<string>('bois-25');
  const [routeImageIdx, setRouteImageIdx] = useState(0);
  const [routeQty, setRouteQty] = useState(1);
  const [internalCart, setInternalCart] = useState<ToolCartItem[]>([]);
  const [internalCartOpen, setInternalCartOpen] = useState(false);
  const cart = externalCart ?? internalCart;
  const setCart = setExternalCart ?? setInternalCart;
  const cartOpen = externalCartOpen ?? internalCartOpen;
  const setCartOpen = setExternalCartOpen ?? setInternalCartOpen;

  const routeProduct = useMemo(() => {
    if (!selectedProductSlug) return null;
    return TOOLS_CATALOG.find((p) => p.id === selectedProductSlug) || null;
  }, [selectedProductSlug]);

  useEffect(() => {
    if (!routeProduct) return;
    setRouteImageIdx(0);
    setRouteQty(1);
    if (routeProduct.variants && routeProduct.variants.length > 0) {
      setSelectedVersionId(routeProduct.variants[0].versionId);
      setSelectedTopId(routeProduct.variants[0].topId || '');
    }
  }, [routeProduct?.id]);

  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Order submission state inside Cart Drawer
  const [deliveryMode, setDeliveryMode] = useState<ToolDeliveryMode>('relay');
  const [orderForm, setOrderForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    city: '',
    notes: '',
  });
  const [isOrdering, setIsOrdering] = useState(false);
  const [isRedirectingToStripe, setIsRedirectingToStripe] = useState(false);
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [paymentCanceledNotice, setPaymentCanceledNotice] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [gtaConsole, setGtaConsole] = useState<GtaConsoleChoice | ''>('');
  const [selectedRelayPoint, setSelectedRelayPoint] = useState<SelectedRelayPoint | null>(null);
  const [cocolisAccepted, setCocolisAccepted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/payment-status')
      .then((res) => (res.ok ? res.json() : { stripeEnabled: false }))
      .then((data) => {
        if (!cancelled) {
          setStripeEnabled(Boolean(data?.stripeEnabled));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStripeEnabled(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('paiement') === 'annule') {
      setPaymentCanceledNotice(true);
    }
  }, []);

  // Dynamic facets computed from TOOLS_CATALOG
  const availableBrands = useMemo(() => {
    const counts: Record<string, number> = {};
    TOOLS_CATALOG.forEach((item) => {
      counts[item.brand] = (counts[item.brand] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b, 'fr'))
      .map(([name, count]) => ({ name, count }));
  }, []);

  const availableProductTypes = useMemo(() => {
    const counts: Record<string, number> = {};
    TOOLS_CATALOG.forEach((item) => {
      counts[item.productType] = (counts[item.productType] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b, 'fr'))
      .map(([name, count]) => ({ name, count }));
  }, []);

  const activeDomainsInCatalog = useMemo(() => {
    const counts: Record<string, number> = {};
    TOOLS_CATALOG.forEach((item) => {
      counts[item.domain] = (counts[item.domain] || 0) + 1;
    });
    const ordered = TOOL_DOMAINS.map((domain) => ({
      name: domain,
      count: counts[domain] || 0,
    })).filter((d) => d.count > 0);
    const extras = Object.entries(counts)
      .filter(([domain]) => !TOOL_DOMAINS.includes(domain))
      .map(([name, count]) => ({ name, count }));
    return [...ordered, ...extras];
  }, []);

  const isPackProduct = (item: ToolProduct) =>
    Boolean(
      item.isPack ||
        item.productType.toLowerCase().includes('pack') ||
        item.productType.toLowerCase().includes('lot')
    );

  const packProducts = useMemo(() => TOOLS_CATALOG.filter(isPackProduct), []);
  const nonNightGarageNoelPacks = useMemo(
    () => NOEL_PACKS_CATALOG.filter((p) => !isGtaPromoPackId(p.id)),
    []
  );

  const indexedCatalog = useMemo(
    () =>
      TOOLS_CATALOG.map((item) => ({
        item,
        haystack: buildProductSearchHaystack(item),
      })),
    []
  );

  // Instant matches across full catalog (used by Hero search dropdown)
  const globalSearchResults = useMemo(() => {
    const tokens = normalizeSearchText(searchQuery).trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];
    return indexedCatalog
      .filter(({ haystack }) => tokens.every((token) => haystack.includes(token)))
      .map(({ item }) => item);
  }, [indexedCatalog, searchQuery]);

  // Filtered & sorted catalog
  const filteredProducts = useMemo(() => {
    const tokens = normalizeSearchText(searchQuery).trim().split(/\s+/).filter(Boolean);
    const hasSearchQuery = tokens.length > 0;

    const filtered = indexedCatalog
      .filter(({ item, haystack }) => {
        if (onlyPacks && !isPackProduct(item)) return false;
        if (!onlyPacks && !hasSearchQuery && isGtaPromoPackId(item.id)) return false;
        if (selectedDomain !== 'all' && item.domain !== selectedDomain) return false;
        if (selectedBrands.length > 0 && !selectedBrands.includes(item.brand)) return false;
        if (selectedProductTypes.length > 0 && !selectedProductTypes.includes(item.productType)) return false;
        if (onlyInStock && !item.inStock) return false;

        if (priceRange === 'under-30' && item.price >= 30) return false;
        if (priceRange === 'under-60' && item.price >= 60) return false;
        if (priceRange === '50-150' && (item.price < 50 || item.price > 150)) return false;
        if (priceRange === 'over-150' && item.price <= 150) return false;
        if (
          priceRange === 'free-relay-150' &&
          !(typeof item.shippingRelayPrice === 'number' && (item.price >= 150 || item.shippingRelayPrice === 0))
        ) {
          return false;
        }

        if (tokens.length > 0 && !tokens.every((token) => haystack.includes(token))) {
          return false;
        }

        return true;
      })
      .map(({ item }) => item);

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'fr');
      // featured: single products first, packs at the end
      const aIsPack = isPackProduct(a) ? 1 : 0;
      const bIsPack = isPackProduct(b) ? 1 : 0;
      if (aIsPack !== bIsPack) return aIsPack - bIsPack;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [indexedCatalog, searchQuery, selectedDomain, selectedBrands, selectedProductTypes, priceRange, onlyInStock, onlyPacks, sortBy]);

  const activeFilterCount =
    (selectedDomain !== 'all' ? 1 : 0) +
    selectedBrands.length +
    selectedProductTypes.length +
    (priceRange !== 'all' ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (onlyPacks ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedDomain('all');
    setSelectedBrands([]);
    setSelectedProductTypes([]);
    setPriceRange('all');
    setOnlyInStock(false);
    setOnlyPacks(false);
    setSortBy('featured');
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const toggleProductType = (productType: string) => {
    setSelectedProductTypes((prev) =>
      prev.includes(productType) ? prev.filter((t) => t !== productType) : [...prev, productType]
    );
  };

  // Cart Operations
  const addToCart = (product: ToolProduct, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });
    setOrderSubmitted(false);
    setJustAddedId(product.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
    trackEvent('tool_added_to_cart', { sku: product.sku, name: product.name, qty: quantity });
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== id));
  };

  const FREE_RELAY_THRESHOLD = FREE_RELAY_THRESHOLD_EUR;
  const CHRISTMAS_DISCOUNT_THRESHOLD = CHRISTMAS_DISCOUNT_THRESHOLD_EUR;

  const totalItemsInCart = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const hasNightGaragePack = cart.some((item) => isGtaPromoPackId(item.product.id));
  const gtaUnlocked = hasNightGaragePack;
  const christmasDiscount =
    !gtaUnlocked && cartSubtotal >= CHRISTMAS_DISCOUNT_THRESHOLD
      ? Math.round(cartSubtotal * 0.05 * 100) / 100
      : 0;

  const cartShipping = useMemo(
    () => calculateCartShipping(cart, cartSubtotal, FREE_RELAY_THRESHOLD),
    [cart, cartSubtotal, FREE_RELAY_THRESHOLD]
  );

  const {
    totalProductWeightKg,
    totalPackedWeightKg,
    mondialRelayWeightKg,
    mondialRelayParcelCount,
    hasCocolis,
    cocolisWeightKg,
    tierLabel: cartTierLabel,
    rawRelayShippingCost,
    relayShippingCost,
    homeShippingCost,
    qualifiesFreeRelay,
    remainingForFreeRelay,
  } = cartShipping;

  useEffect(() => {
    if (hasCocolis) {
      setDeliveryMode((prev) => {
        if (prev === 'pickup') return 'pickup';
        if (mondialRelayParcelCount === 0) return 'home_cocolis';
        if (prev === 'home' || prev === 'home_cocolis') return 'home_cocolis';
        return 'relay_cocolis';
      });
    } else {
      setCocolisAccepted(false);
      setDeliveryMode((prev) => {
        if (prev === 'relay_cocolis') return 'relay';
        if (prev === 'home_cocolis') return 'home';
        return prev;
      });
    }
  }, [hasCocolis, mondialRelayParcelCount]);

  const selectedShippingCost: number | null =
    deliveryMode === 'pickup'
      ? 0
      : deliveryMode === 'relay' || deliveryMode === 'relay_cocolis'
        ? mondialRelayParcelCount > 0
          ? relayShippingCost
          : 0
        : deliveryMode === 'home_cocolis'
          ? mondialRelayParcelCount > 0
            ? homeShippingCost
            : 0
          : homeShippingCost;

  const cartTotal =
    Math.round((cartSubtotal - christmasDiscount + (selectedShippingCost ?? 0)) * 100) / 100;

  const melCheck = useMemo(() => checkMelLocation(orderForm.city), [orderForm.city]);
  const isPickupImpossible = melCheck.status === 'outside_mel';

  const openProductModal = (product: ToolProduct, imageIdx = 0) => {
    setActiveProduct(product);
    setActiveModalImageIdx(imageIdx);
    setModalQty(1);
    if (product.variants && product.variants.length > 0) {
      setSelectedVersionId(product.variants[0].versionId);
      setSelectedTopId(product.variants[0].topId || '');
    }
    onSelectProductSlug?.(product.id);
  };

  const closeProductModal = () => {
    setActiveProduct(null);
    onSelectProductSlug?.(null);
  };

  const activeVariant = useMemo(() => {
    const targetProduct = activeProduct || routeProduct;
    if (!targetProduct?.variants || targetProduct.variants.length === 0) return null;
    const hasTopOptions = Boolean(targetProduct.topOptions && targetProduct.topOptions.length > 0);
    return (
      targetProduct.variants.find((v) =>
        hasTopOptions
          ? v.versionId === selectedVersionId && v.topId === selectedTopId
          : v.versionId === selectedVersionId
      ) || targetProduct.variants[0]
    );
  }, [activeProduct, routeProduct, selectedVersionId, selectedTopId]);

  const handleOpenProductCart = (product: ToolProduct) => {
    if (product.variants && product.variants.length > 0) {
      openProductModal(product, 0);
      return;
    }
    const alreadyInCart = cart.some((item) => item.product.id === product.id);
    if (!alreadyInCart) {
      addToCart(product, 1);
    }
    setOrderSubmitted(false);
    setCartOpen(true);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHeroSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setHeroSearchOpen(false);
    setSelectedDomain('all');
    setSelectedBrands([]);
    setSelectedProductTypes([]);
    setPriceRange('all');
    setOnlyInStock(false);
    setOnlyPacks(false);
    scrollToSection('catalogue-produits');
  };

  const isRelaySelectionRequired =
    (deliveryMode === 'relay' || deliveryMode === 'relay_cocolis') &&
    mondialRelayParcelCount > 0 &&
    relayShippingCost !== null;
  const isRelayMissing = isRelaySelectionRequired && !selectedRelayPoint;
  const isCocolisConfirmationRequired = hasCocolis && deliveryMode !== 'pickup';
  const isCocolisMissing = isCocolisConfirmationRequired && !cocolisAccepted;

  const canPayWithStripe =
    stripeEnabled &&
    (deliveryMode === 'pickup' ||
      (deliveryMode === 'relay' && !hasCocolis && mondialRelayParcelCount > 0) ||
      (deliveryMode === 'relay_cocolis' && hasCocolis && mondialRelayParcelCount > 0) ||
      (deliveryMode === 'home_cocolis' && hasCocolis)) &&
    selectedShippingCost !== null;

  const validateCheckoutForm = (): string | null => {
    if (cart.length === 0) {
      return 'Votre panier est vide.';
    }
    if (!orderForm.fullName.trim() || orderForm.fullName.trim().length < 2) {
      return 'Veuillez renseigner votre nom complet.';
    }
    const phoneClean = orderForm.phone.replace(/[\s.-]/g, '');
    if (!/^(?:(?:\+|00)33|0)[1-9]\d{8}$/.test(phoneClean)) {
      return 'Veuillez saisir un numéro de téléphone valide (ex: 06 12 34 56 78).';
    }
    if (!orderForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orderForm.email.trim())) {
      return 'Veuillez saisir une adresse email valide.';
    }
    if (!orderForm.city.trim()) {
      return deliveryMode === 'relay' || (deliveryMode === 'relay_cocolis' && mondialRelayParcelCount > 0)
        ? 'Veuillez indiquer votre ville, code postal ou Point Relais Mondial Relay.'
        : deliveryMode === 'home' || deliveryMode === 'home_cocolis'
          ? 'Veuillez indiquer votre adresse complète, code postal et ville de livraison.'
          : 'Veuillez indiquer votre ville ou adresse de livraison/retrait.';
    }
    if (isRelayMissing) {
      return 'Veuillez sélectionner ou saisir votre Point Relais Mondial Relay avant de valider.';
    }
    if (isCocolisMissing) {
      return 'Veuillez cocher la case confirmant que la livraison des articles lourds sera facturée séparément sur devis (Cocolis).';
    }
    if (deliveryMode === 'pickup' && melCheck.status !== 'in_mel') {
      return (
        melCheck.message ||
        'Impossible : la remise en main propre (0 €) est réservée uniquement aux communes et codes postaux de la Métropole Européenne de Lille (MEL).'
      );
    }
    if (gtaUnlocked && !gtaConsole) {
      return 'Veuillez choisir votre console (PS5 ou Xbox Series) pour recevoir votre GTA 6 offert.';
    }
    return null;
  };

  const dispatchOrderToFormbold = async (stripeHeaderPrefix?: string) => {
    const itemsSummary = cart
      .map(
        (i) =>
          `- ${i.quantity}x ${i.product.name} [${i.product.brand} / ${i.product.sku}] (${formatEuro(i.product.price)} u.)`
      )
      .join('\n');

    const mrCostLabel =
      relayShippingCost !== null
        ? relayShippingCost === 0
          ? 'OFFERT dès 150 €*'
          : formatEuro(relayShippingCost)
        : 'Sur devis';

    const cocolisDetail = hasCocolis
      ? ` + Cocolis (${cocolisWeightKg !== null ? `${formatWeightKg(cocolisWeightKg)} emballés · ` : ''}devis sous 24 h)`
      : '';

    const deliveryLabel =
      deliveryMode === 'pickup'
        ? 'Remise en main propre (Métropole Lilloise — 0 €)'
        : deliveryMode === 'relay_cocolis'
          ? `Point Relais Mondial Relay – ${mondialRelayParcelCount} colis (${mrCostLabel})${cocolisDetail}`
          : deliveryMode === 'home_cocolis'
            ? mondialRelayParcelCount > 0
              ? `Domicile Mondial Relay – ${mondialRelayParcelCount} colis (${homeShippingCost !== null ? formatEuro(homeShippingCost) : 'Sur devis'})${cocolisDetail}`
              : `Livraison via Cocolis (${cocolisWeightKg !== null ? `${formatWeightKg(cocolisWeightKg)} emballés · ` : ''}devis sous 24 h)`
            : deliveryMode === 'relay'
              ? `Point Relais Mondial Relay${mondialRelayParcelCount > 1 ? ` – ${mondialRelayParcelCount} colis` : ''} (${mrCostLabel})`
              : `Livraison à domicile Mondial Relay${mondialRelayParcelCount > 1 ? ` – ${mondialRelayParcelCount} colis` : ''} (${homeShippingCost !== null ? formatEuro(homeShippingCost) : 'Sur devis'})`;

    const gtaGiftSummary = gtaUnlocked
      ? `\nCADEAU : GTA 6 offert – console : ${gtaConsole}`
      : '';

    const relayPointLine =
      isRelaySelectionRequired && selectedRelayPoint
        ? `\nPOINT RELAIS : ${formatRelayPointSummary(selectedRelayPoint)}`
        : '';

    const cocolisLine = isCocolisConfirmationRequired
      ? `\nCOCOLIS ARTICLES LOURDS : Devis à envoyer sous 24 h (${cocolisWeightKg !== null ? `${formatWeightKg(cocolisWeightKg)} emballés` : 'poids sur devis'})`
      : '';

    const messagePrefix = stripeHeaderPrefix ? `${stripeHeaderPrefix}\n\n` : '';

    const formPayload = new FormData();
    formPayload.append(
      'type',
      stripeHeaderPrefix
        ? `COMMANDE OUTILLAGE WAM AUTO — ${stripeHeaderPrefix}`
        : 'COMMANDE OUTILLAGE WAM AUTO'
    );
    formPayload.append('name', orderForm.fullName.trim());
    formPayload.append('phone', orderForm.phone.trim());
    formPayload.append('email', orderForm.email.trim());
    formPayload.append('cityPostalCode', orderForm.city.trim());
    formPayload.append('deliveryMode', deliveryLabel);
    if (isRelaySelectionRequired && selectedRelayPoint) {
      formPayload.append('relayPoint', formatRelayPointSummary(selectedRelayPoint));
    }
    if (gtaUnlocked && gtaConsole) {
      formPayload.append('gta6Console', gtaConsole);
    }
    formPayload.append(
      'message',
      `${messagePrefix}COMMANDE OUTILLAGE (${totalItemsInCart} articles · Sous-total: ${formatEuro(cartSubtotal)}${
        christmasDiscount > 0
          ? ` · Remise Noël -5% (≥300€): -${formatEuro(christmasDiscount)}`
          : gtaUnlocked
            ? ` · GTA 6 offert (${gtaConsole}) : 0,00 €`
            : ''
      } · Livraison: ${deliveryLabel} · Total: ${
        selectedShippingCost !== null
          ? `${formatEuro(cartTotal)}${isCocolisConfirmationRequired ? ' + devis Cocolis sous 24 h' : ''}`
          : `${formatEuro(cartSubtotal - christmasDiscount)} + frais sur devis`
      })${relayPointLine}${cocolisLine}${gtaGiftSummary}\n\nArticles:\n${itemsSummary}\n\nRemarques client: ${orderForm.notes || 'Aucune'}`
    );

    await fetch('https://formbold.com/s/oeYw5', {
      method: 'POST',
      body: formPayload,
      headers: { Accept: 'application/json' },
    });
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError('');

    const validationError = validateCheckoutForm();
    if (validationError) {
      setOrderError(validationError);
      return;
    }

    setIsOrdering(true);
    trackEvent('tool_order_submitted', { total: cartTotal, itemCount: totalItemsInCart });

    try {
      await dispatchOrderToFormbold();
    } catch (err) {
      console.warn('Order submission dispatch:', err);
    } finally {
      setIsOrdering(false);
      setOrderSubmitted(true);
      setCart([]);
      setGtaConsole('');
      setSelectedRelayPoint(null);
      setCocolisAccepted(false);
    }
  };

  const handleStripeCheckout = async () => {
    setOrderError('');

    const validationError = validateCheckoutForm();
    if (validationError) {
      setOrderError(validationError);
      return;
    }

    if (!canPayWithStripe) {
      setOrderError(
        'Le paiement en ligne par carte est disponible pour le Point Relais Mondial Relay, la livraison mixte Mondial Relay + Cocolis ou la remise en main propre.'
      );
      return;
    }

    setIsRedirectingToStripe(true);
    trackEvent('checkout_started', {
      total: cartTotal,
      itemCount: totalItemsInCart,
      deliveryMode,
    });

    try {
      await dispatchOrderToFormbold('PAIEMENT EN LIGNE STRIPE EN COURS');
    } catch (err) {
      console.warn('Order pre-payment notification dispatch:', err);
    }

    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((item) => ({
            id: item.product.id,
            quantity: item.quantity,
          })),
          deliveryMode,
          relayPoint: isRelaySelectionRequired ? selectedRelayPoint : undefined,
          cocolisAccepted: isCocolisConfirmationRequired ? cocolisAccepted : undefined,
          customer: {
            fullName: orderForm.fullName.trim(),
            email: orderForm.email.trim(),
            phone: orderForm.phone.trim(),
            city: orderForm.city.trim(),
          },
          gtaConsole: gtaUnlocked ? gtaConsole : undefined,
          notes: orderForm.notes.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data?.url !== 'string' || !data.url.startsWith('https://')) {
        setOrderError(
          data?.error ||
            'Impossible de lancer le paiement en ligne par carte. Vous pouvez réessayer ou envoyer votre commande sans payer.'
        );
        setIsRedirectingToStripe(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      setOrderError(
        'Erreur réseau lors de la connexion au paiement sécurisé. Vous pouvez réessayer ou envoyer votre commande sans payer.'
      );
      setIsRedirectingToStripe(false);
    }
  };

  const renderSvgIllustration = (product: ToolProduct) => {
    const iconProps = { className: 'w-14 h-14 text-amber-400/80 stroke-[1.5]' };
    let IconEl = <Wrench {...iconProps} />;
    if (product.svgIconKey === 'scanner') IconEl = <Cpu {...iconProps} />;
    if (product.svgIconKey === 'gauge') IconEl = <Gauge {...iconProps} />;
    if (product.svgIconKey === 'brake') IconEl = <Disc {...iconProps} />;
    if (product.svgIconKey === 'battery') IconEl = <BatteryCharging {...iconProps} />;

    return (
      <div className="w-full h-full bg-[#121318] relative flex flex-col items-center justify-center p-6 select-none overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(251, 191, 36, 0.25) 1px, transparent 0)',
            backgroundSize: '18px 18px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-3 text-center">
          <div className="w-20 h-20 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center shadow-inner">
            {IconEl}
          </div>
          <div className="space-y-0.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-amber-400/90 block">
              {product.sku}
            </span>
            <span className="text-[11px] font-medium text-neutral-400 block max-w-[200px] truncate">
              {product.productType}
            </span>
            <span className="text-[10px] text-neutral-500 block pt-0.5">
              Photo à venir
            </span>
          </div>
        </div>
      </div>
    );
  };

  const FilterPanelContent = () => (
    <div className="space-y-6">
      {/* Header & Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
        <span className="font-display font-bold text-sm text-white flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-amber-400" />
          <span>Filtres catalogue</span>
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-xs font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>

      {/* Marque */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
          Marque
        </h3>
        {availableBrands.length === 0 ? (
          <p className="text-[11px] text-neutral-500 leading-relaxed">
            Les marques s’afficheront automatiquement dès l’ajout des références.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {availableBrands.map((brand) => {
              const checked = selectedBrands.includes(brand.name);
              return (
                <label
                  key={brand.name}
                  className="flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg hover:bg-neutral-900 cursor-pointer text-xs transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-neutral-200">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBrand(brand.name)}
                      className="w-4 h-4 rounded border-neutral-700 bg-neutral-950 accent-amber-400 cursor-pointer"
                    />
                    <span className={checked ? 'font-semibold text-white' : ''}>{brand.name}</span>
                  </span>
                  <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                    {brand.count}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Type de produit */}
      <div className="space-y-2.5 pt-4 border-t border-neutral-800/80">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
          Type de produit
        </h3>
        {availableProductTypes.length === 0 ? (
          <p className="text-[11px] text-neutral-500 leading-relaxed">
            Les catégories de produits s’afficheront automatiquement avec les articles.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {availableProductTypes.map((type) => {
              const checked = selectedProductTypes.includes(type.name);
              return (
                <label
                  key={type.name}
                  className="flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg hover:bg-neutral-900 cursor-pointer text-xs transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-neutral-200 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleProductType(type.name)}
                      className="w-4 h-4 rounded border-neutral-700 bg-neutral-950 accent-amber-400 cursor-pointer shrink-0"
                    />
                    <span className={`truncate ${checked ? 'font-semibold text-white' : ''}`}>
                      {type.name}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-neutral-500 tabular-nums shrink-0">
                    {type.count}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Tranche de prix */}
      <div className="space-y-2.5 pt-4 border-t border-neutral-800/80">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
          Budget / Prix
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all', label: 'Tous prix' },
            { id: 'under-30', label: '< 30 €' },
            { id: 'under-60', label: '< 60 €' },
            { id: '50-150', label: '50 – 150 €' },
            { id: 'over-150', label: '> 150 €' },
            { id: 'free-relay-150', label: 'Relais 0 € (≥150€*)' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPriceRange(opt.id as any)}
              className={`py-2 px-2 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap truncate ${
                priceRange === opt.id
                  ? 'bg-amber-400/15 border-amber-400 text-amber-300 font-semibold'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Disponibilité & Offres */}
      <div className="pt-4 border-t border-neutral-800/80 space-y-2">
        <label className="flex items-center justify-between gap-2 py-1.5 cursor-pointer text-xs">
          <span className="font-semibold text-neutral-200">En stock uniquement</span>
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="w-4 h-4 rounded border-neutral-700 bg-neutral-950 accent-amber-400 cursor-pointer"
          />
        </label>
        {packProducts.length > 0 && (
          <label className="flex items-center justify-between gap-2 py-1.5 cursor-pointer text-xs">
            <span className="font-semibold text-amber-300">Packs &amp; Lots uniquement</span>
            <input
              type="checkbox"
              checked={onlyPacks}
              onChange={(e) => setOnlyPacks(e.target.checked)}
              className="w-4 h-4 rounded border-neutral-700 bg-neutral-950 accent-amber-400 cursor-pointer"
            />
          </label>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-12 pb-24 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {paymentCanceledNotice && (
        <div
          role="status"
          className="rounded-2xl border border-amber-400/50 bg-amber-400/10 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-100"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-semibold">
              Paiement annulé, votre panier est conservé.
            </span>
          </div>
          <div className="flex items-center gap-2">
            {totalItemsInCart > 0 && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs cursor-pointer transition-colors"
              >
                Voir mon panier ({totalItemsInCart})
              </button>
            )}
            <button
              type="button"
              onClick={() => setPaymentCanceledNotice(false)}
              aria-label="Fermer ce message"
              className="p-1 text-amber-200/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Dedicated Indexable Product Page when visited via /outillage/<slug> */}
      {routeProduct && !activeProduct && (() => {
        const isPackRoute = Boolean(routeProduct.isPack);
        const existingGallery =
          activeVariant && activeVariant.images.length > 0
            ? activeVariant.images
            : routeProduct.images && routeProduct.images.length > 0
              ? routeProduct.images
              : routeProduct.image
                ? [routeProduct.image]
                : [];
        const totalSlides = isPackRoute ? 1 + existingGallery.length : existingGallery.length;
        const safeImgIdx = Math.min(routeImageIdx, Math.max(0, totalSlides - 1));
        const currentImg = isPackRoute
          ? safeImgIdx > 0
            ? existingGallery[safeImgIdx - 1]
            : null
          : existingGallery[safeImgIdx] || activeVariant?.image || routeProduct.image;
        const showingPackVisual = isPackRoute && safeImgIdx === 0;
        const displayedSku = activeVariant ? activeVariant.sku : routeProduct.sku;
        const displayedPrice = activeVariant ? activeVariant.price : routeProduct.price;
        const displayedWarranty = activeVariant ? activeVariant.warranty : routeProduct.warranty;
        const displayedWeightKg = activeVariant?.weightKg ?? routeProduct.weightKg;
        const computedShipping =
          displayedWeightKg !== undefined
            ? calculateShippingFromProductWeight(
                activeVariant
                  ? {
                      sku: activeVariant.sku,
                      isPack: Boolean(routeProduct.isPack),
                      weightKg: displayedWeightKg,
                    }
                  : routeProduct
              )
            : null;
        const pageRelayPrice = computedShipping
          ? computedShipping.relayPrice
          : routeProduct.shippingRelayPrice;
        const pageHomePrice = computedShipping
          ? computedShipping.homePrice
          : routeProduct.shippingHomePrice;
        const pageShippingNote = computedShipping
          ? computedShipping.hasCocolis
            ? computedShipping.hasMondialRelay
              ? `+ Articles lourds (${formatWeightKg(computedShipping.cocolisWeightKg)}) : Livraison via Cocolis (devis sous 24 h)`
              : COCOLIS_SHIPPING_NOTE
            : undefined
          : routeProduct.shippingNote
            ? COCOLIS_SHIPPING_NOTE
            : undefined;
        const modulesList = activeVariant?.moduleDetails ?? routeProduct.moduleDetails;
        const isNightGarageRoute = isGtaPromoPackId(routeProduct.id);

        return (
          <article
            id="fiche-produit-seo"
            className={`relative rounded-3xl border shadow-2xl overflow-hidden ${
              isNightGarageRoute
                ? 'border-[#ff2fb3]/60 bg-gradient-to-br from-[#2d0b55] via-[#1a0633] to-[#12031f] shadow-[0_24px_60px_-15px_rgba(255,47,179,0.35)]'
                : 'border-amber-400/35 bg-neutral-950'
            }`}
          >
            {isNightGarageRoute && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 14% 16%, rgba(255, 47, 179, 0.25) 0%, transparent 45%), radial-gradient(circle at 88% 22%, rgba(34, 228, 255, 0.18) 0%, transparent 42%)',
                }}
              />
            )}

            {/* Breadcrumb Bar */}
            <div
              className={`relative z-10 px-4 sm:px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3 text-xs ${
                isNightGarageRoute
                  ? 'border-[#ff2fb3]/35 bg-[#2d0b55]/60'
                  : 'border-neutral-800/80 bg-neutral-900/50'
              }`}
            >
              <nav
                aria-label="Fil d'Ariane"
                className={`flex items-center gap-2 flex-wrap ${
                  isNightGarageRoute ? 'text-pink-100/80' : 'text-neutral-400'
                }`}
              >
                <a
                  href={pageToPath('home')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Accueil
                </a>
                <span aria-hidden="true">/</span>
                <a
                  href={pageToPath('outillage')}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectProductSlug?.(null);
                  }}
                  className={`transition-colors ${
                    isNightGarageRoute ? 'hover:text-[#ff6ec7]' : 'hover:text-amber-400'
                  }`}
                >
                  Outillage professionnel
                </a>
                <span aria-hidden="true">/</span>
                <span
                  className={`font-semibold truncate ${
                    isNightGarageRoute ? 'text-[#ff6ec7]' : 'text-amber-400'
                  }`}
                >
                  {routeProduct.name}
                </span>
              </nav>

              <a
                href={pageToPath('outillage')}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectProductSlug?.(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
                  isNightGarageRoute
                    ? 'bg-[#2d0b55]/70 hover:bg-[#2d0b55] border-[#ff2fb3]/40 text-pink-50'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-200'
                }`}
              >
                <ArrowLeft
                  className={`w-3.5 h-3.5 ${isNightGarageRoute ? 'text-[#22e4ff]' : 'text-amber-400'}`}
                />
                <span>Voir tout le catalogue</span>
              </a>
            </div>

            {isNightGarageRoute && (
              <div className="relative z-10 px-4 sm:px-6 py-3 bg-[#2d0b55]/75 border-b border-[#ff2fb3]/45 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                  🎮 GTA 6 offert avec ce pack (PS5 ou Xbox, valeur 79,99 €)
                </span>
                <span className="text-[11px] font-bold text-[#22e4ff]">
                  Édition Night Garage · Non cumulable avec -5 %
                </span>
              </div>
            )}

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
              {/* Left Gallery */}
              <div
                className={`lg:col-span-5 flex flex-col justify-between p-6 ${
                  isNightGarageRoute
                    ? 'bg-[#2d0b55]/45 border-b lg:border-b-0 lg:border-r border-[#ff2fb3]/30'
                    : showingPackVisual ||
                        (currentImg && routeProduct.imageFit === 'contain')
                      ? 'bg-white'
                      : 'bg-[#121318]'
                }`}
              >
                <div className="flex-1 flex items-center justify-center min-h-[280px] lg:min-h-[380px]">
                  {showingPackVisual ? (
                    <div className="w-full max-w-[360px] mx-auto">
                      <PackVisual pack={routeProduct} />
                    </div>
                  ) : currentImg ? (
                    <div
                      className={
                        isNightGarageRoute
                          ? 'w-full rounded-2xl bg-white p-3 shadow-lg flex items-center justify-center'
                          : 'w-full h-full flex items-center justify-center'
                      }
                    >
                      <img
                        src={currentImg}
                        alt={`${routeProduct.name} - ${routeProduct.brand} Réf. ${displayedSku}`}
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={handleProductImageError}
                        className={`w-full h-full max-h-[380px] object-center ${
                          routeProduct.imageFit === 'contain' ? 'object-contain' : 'object-cover rounded-xl'
                        }`}
                      />
                    </div>
                  ) : (
                    renderSvgIllustration(routeProduct)
                  )}
                </div>

                {((isPackRoute && existingGallery.length > 0) ||
                  (!isPackRoute && existingGallery.length > 1)) && (
                  <div
                    className={`flex flex-wrap items-center justify-center gap-2 pt-3 border-t mt-4 ${
                      isNightGarageRoute
                        ? 'border-[#ff2fb3]/35 bg-[#2d0b55]/60 rounded-xl p-2.5'
                        : 'border-neutral-200/80'
                    }`}
                  >
                    {isPackRoute && (
                      <button
                        type="button"
                        onClick={() => setRouteImageIdx(0)}
                        aria-label={`Visuel principal du pack ${routeProduct.name}`}
                        className={`w-14 h-14 rounded-lg overflow-hidden border-2 p-0.5 bg-white cursor-pointer transition-all ${
                          safeImgIdx === 0
                            ? isNightGarageRoute
                              ? 'border-[#ff2fb3] ring-2 ring-[#22e4ff]/40'
                              : 'border-amber-500 ring-2 ring-amber-400/30'
                            : 'border-neutral-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <PackVisual pack={routeProduct} compact />
                      </button>
                    )}
                    {existingGallery.map((imgUrl, idx) => {
                      const targetIdx = isPackRoute ? idx + 1 : idx;
                      return (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setRouteImageIdx(targetIdx)}
                          className={`w-14 h-14 rounded-lg overflow-hidden border-2 p-1 bg-white cursor-pointer transition-all ${
                            safeImgIdx === targetIdx
                              ? isNightGarageRoute
                                ? 'border-[#ff2fb3] ring-2 ring-[#22e4ff]/40'
                                : 'border-amber-500 ring-2 ring-amber-400/30'
                              : 'border-neutral-200 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${routeProduct.name} - ${routeProduct.brand} Réf. ${displayedSku} vue ${idx + 1}`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={handleProductImageError}
                            className="w-full h-full object-contain"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Details */}
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div
                    className={`flex flex-wrap items-center gap-2 text-xs ${
                      isNightGarageRoute ? 'text-pink-100/80' : 'text-neutral-400'
                    }`}
                  >
                    <span
                      className={`font-bold uppercase ${
                        isNightGarageRoute ? 'text-[#22e4ff]' : 'text-amber-400'
                      }`}
                    >
                      {routeProduct.brand}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{routeProduct.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-mono font-semibold ${
                        isNightGarageRoute ? 'text-white' : 'text-neutral-200'
                      }`}
                    >
                      Réf. {displayedSku}
                    </span>
                  </div>

                  <div>
                    <h1
                      className={`font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight ${
                        isNightGarageRoute ? 'gta-neon-title' : ''
                      }`}
                    >
                      {routeProduct.name}
                    </h1>
                    <p
                      className={`text-xs mt-1.5 ${
                        isNightGarageRoute ? 'text-pink-100/85' : 'text-neutral-400'
                      }`}
                    >
                      Catégorie :{' '}
                      <strong className={isNightGarageRoute ? 'text-white' : 'text-neutral-200'}>
                        {routeProduct.productType}
                      </strong>
                    </p>
                  </div>

                  <div
                    className={`flex flex-wrap items-baseline justify-between gap-3 py-3 border-y ${
                      isNightGarageRoute ? 'border-[#ff2fb3]/40' : 'border-neutral-800'
                    }`}
                  >
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-display font-black text-3xl sm:text-4xl tabular-nums ${
                          isNightGarageRoute ? 'text-[#ff6ec7]' : 'text-amber-400'
                        }`}
                      >
                        {formatEuro(displayedPrice)}
                      </span>
                      {routeProduct.originalPrice && (
                        <span
                          className={`text-sm line-through tabular-nums ${
                            isNightGarageRoute ? 'text-purple-200/70' : 'text-neutral-500'
                          }`}
                        >
                          {formatEuro(routeProduct.originalPrice)}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        isNightGarageRoute ? 'text-[#22e4ff]' : 'text-emerald-400'
                      }`}
                    >
                      {activeVariant
                        ? activeVariant.topLabel
                          ? `${activeVariant.versionLabel} · ${activeVariant.topLabel}`
                          : activeVariant.versionLabel
                        : routeProduct.stockLabel || (routeProduct.inStock ? 'En stock' : 'Sur commande')}
                    </span>
                  </div>

                  {routeProduct.variants && routeProduct.versionOptions && (
                    <div className="p-4 rounded-2xl bg-neutral-900/80 border border-amber-400/30 space-y-4">
                      <div className="space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 block">
                          {routeProduct.versionOptionLabel ||
                            (routeProduct.topOptions && routeProduct.topOptions.length > 0
                              ? '1. Version d’équipement :'
                              : 'Version d’équipement :')}
                        </span>
                        <div
                          className={`grid grid-cols-1 gap-2 ${
                            routeProduct.versionOptions.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                          }`}
                        >
                          {routeProduct.versionOptions.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setSelectedVersionId(opt.id);
                                setRouteImageIdx(0);
                              }}
                              className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                                selectedVersionId === opt.id
                                  ? 'bg-amber-400/15 border-amber-400 text-white'
                                  : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                              }`}
                            >
                              <span className="text-xs font-bold block">{opt.label}</span>
                              {opt.sublabel && (
                                <span className="text-[11px] text-neutral-400 block">{opt.sublabel}</span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {routeProduct.topOptions && routeProduct.topOptions.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 block">
                            2. Plan de travail :
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {routeProduct.topOptions.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  setSelectedTopId(opt.id);
                                  setRouteImageIdx(0);
                                }}
                                className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                  selectedTopId === opt.id
                                    ? 'bg-amber-400/15 border-amber-400 text-amber-300'
                                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <p
                    className={`text-sm leading-relaxed ${
                      isNightGarageRoute ? 'text-pink-100' : 'text-neutral-300'
                    }`}
                  >
                    {activeVariant?.summary || routeProduct.shortDesc}
                  </p>

                  {routeProduct.longDesc && (
                    <p
                      className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line border rounded-xl p-4 ${
                        isNightGarageRoute
                          ? 'bg-[#2d0b55]/60 border-[#ff2fb3]/40 text-pink-100'
                          : 'bg-neutral-900/60 border-neutral-800/80 text-neutral-400'
                      }`}
                    >
                      {routeProduct.longDesc}
                    </p>
                  )}

                  {modulesList && modulesList.length > 0 && (
                    <div className="space-y-2.5">
                      <span
                        className={`text-xs font-bold uppercase tracking-wider block ${
                          isNightGarageRoute ? 'text-[#ff6ec7]' : 'text-amber-400'
                        }`}
                      >
                        Détail des modules inclus :
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {modulesList.map((mod) => (
                          <div
                            key={mod.title}
                            className={`p-3.5 rounded-xl border space-y-1.5 ${
                              isNightGarageRoute
                                ? 'bg-[#2d0b55]/60 border-[#ff2fb3]/40'
                                : 'bg-neutral-900/70 border-neutral-800'
                            }`}
                          >
                            <h2 className="text-xs font-bold text-white">{mod.title}</h2>
                            <ul
                              className={`space-y-1 text-[11px] ${
                                isNightGarageRoute ? 'text-pink-100' : 'text-neutral-300'
                              }`}
                            >
                              {mod.items.map((line, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2
                                    className={`w-3 h-3 shrink-0 mt-0.5 ${
                                      isNightGarageRoute ? 'text-[#22e4ff]' : 'text-emerald-400'
                                    }`}
                                  />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {routeProduct.specs.length > 0 && (
                    <div
                      className={`space-y-2.5 ${
                        isNightGarageRoute
                          ? 'p-4 rounded-2xl bg-[#2d0b55]/60 border border-[#ff2fb3]/40'
                          : ''
                      }`}
                    >
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isNightGarageRoute ? 'text-white' : 'text-neutral-300'
                        }`}
                      >
                        Caractéristiques techniques :
                      </h2>
                      <ul
                        className={`grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs ${
                          isNightGarageRoute ? 'text-pink-100' : 'text-neutral-300'
                        }`}
                      >
                        {routeProduct.specs.map((spec, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                isNightGarageRoute ? 'text-[#22e4ff]' : 'text-emerald-400'
                              }`}
                            />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {routeProduct.documents && routeProduct.documents.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isNightGarageRoute ? 'text-pink-100' : 'text-neutral-300'
                        }`}
                      >
                        Documents PDF à télécharger
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {routeProduct.documents.map((doc) => (
                          <a
                            key={doc.url}
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs transition-colors ${
                              isNightGarageRoute
                                ? 'bg-[#2d0b55]/60 hover:bg-[#2d0b55]/90 border-[#ff2fb3]/40 hover:border-[#22e4ff] text-pink-50'
                                : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 hover:border-amber-400/50 text-neutral-200'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <FileText
                                className={`w-4 h-4 shrink-0 ${
                                  isNightGarageRoute ? 'text-[#ff6ec7]' : 'text-amber-400'
                                }`}
                              />
                              <span className="truncate font-medium">{doc.label}</span>
                            </span>
                            <ExternalLink
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isNightGarageRoute ? 'text-[#22e4ff]' : 'text-neutral-400'
                              }`}
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  <div
                    className={`space-y-1 text-xs ${
                      isNightGarageRoute
                        ? 'p-3.5 rounded-2xl bg-[#2d0b55]/60 border border-[#ff2fb3]/40 text-pink-100'
                        : 'pt-2 text-neutral-400'
                    }`}
                  >
                    {displayedWeightKg !== undefined && (
                      <div>
                        <strong className={isNightGarageRoute ? 'text-white' : 'text-neutral-200'}>
                          Poids produit :
                        </strong>{' '}
                        {formatWeightKg(displayedWeightKg)}
                      </div>
                    )}
                    {displayedWarranty && (
                      <div>
                        <strong className={isNightGarageRoute ? 'text-white' : 'text-neutral-200'}>
                          Garantie :
                        </strong>{' '}
                        {displayedWarranty}
                      </div>
                    )}
                    {(pageShippingNote || pageRelayPrice !== undefined || pageHomePrice !== undefined) && (
                      <div>
                        <strong className={isNightGarageRoute ? 'text-white' : 'text-neutral-200'}>
                          Livraison :
                        </strong>{' '}
                        Main propre MEL : 0 €
                        {pageRelayPrice !== undefined && (
                          <span>
                            {' · '}Point Relais
                            {(computedShipping?.mondialRelayParcelCount ?? 0) > 1
                              ? ` (${computedShipping?.mondialRelayParcelCount} colis)`
                              : ''}{' '}
                            :{' '}
                            {pageRelayPrice === 0 || displayedPrice >= 150 ? (
                              <strong className="text-emerald-400">OFFERT (≥ 150 €*)</strong>
                            ) : (
                              <strong
                                className={isNightGarageRoute ? 'text-[#ff6ec7]' : 'text-amber-300'}
                              >
                                {formatEuro(pageRelayPrice)}
                              </strong>
                            )}
                          </span>
                        )}
                        {pageHomePrice !== undefined && (
                          <span>
                            {' · '}
                            {(computedShipping?.mondialRelayParcelCount ?? 0) > 1
                              ? `Domicile (${computedShipping?.mondialRelayParcelCount} colis)`
                              : 'Domicile'}{' '}
                            :{' '}
                            <strong
                              className={isNightGarageRoute ? 'text-[#ff6ec7]' : 'text-amber-300'}
                            >
                              {formatEuro(pageHomePrice)}
                            </strong>
                          </span>
                        )}
                        {pageShippingNote && (
                          <span>
                            {' · '}
                            <strong
                              className={isNightGarageRoute ? 'text-[#22e4ff]' : 'text-amber-300'}
                            >
                              {pageShippingNote}
                            </strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Add to Cart Row */}
                <div
                  className={`pt-4 border-t flex flex-wrap items-center gap-3 ${
                    isNightGarageRoute ? 'border-[#ff2fb3]/40' : 'border-neutral-800'
                  }`}
                >
                  <div
                    className={`flex items-center border rounded-xl ${
                      isNightGarageRoute
                        ? 'bg-[#2d0b55]/60 border-[#ff2fb3]/40'
                        : 'bg-neutral-900 border-neutral-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setRouteQty((q) => Math.max(1, q - 1))}
                      aria-label="Diminuer la quantité"
                      className={`p-3 cursor-pointer ${
                        isNightGarageRoute
                          ? 'text-pink-100 hover:text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 font-mono text-sm font-bold text-white tabular-nums">
                      {routeQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRouteQty((q) => q + 1)}
                      aria-label="Augmenter la quantité"
                      className={`p-3 cursor-pointer ${
                        isNightGarageRoute
                          ? 'text-pink-100 hover:text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const variantWeight = activeVariant?.weightKg ?? routeProduct.weightKg;
                      const variantShipping =
                        variantWeight !== undefined && activeVariant
                          ? calculateShippingFromProductWeight({
                              sku: activeVariant.sku,
                              isPack: Boolean(routeProduct.isPack),
                              weightKg: variantWeight,
                            })
                          : null;
                      const itemToCart: ToolProduct = activeVariant
                        ? {
                            ...routeProduct,
                            id: `${routeProduct.id}__${activeVariant.id}`,
                            sku: activeVariant.sku,
                            name: `${routeProduct.name.replace(' (Personnalisable)', '')} — ${
                              activeVariant.topLabel
                                ? `${activeVariant.versionLabel} · ${activeVariant.topLabel}`
                                : activeVariant.versionLabel
                            }`,
                            price: activeVariant.price,
                            weightKg: variantWeight,
                            shippingRelayPrice: variantShipping
                              ? variantShipping.relayPrice
                              : routeProduct.shippingRelayPrice,
                            shippingHomePrice: variantShipping
                              ? variantShipping.homePrice
                              : routeProduct.shippingHomePrice,
                            shippingNote: variantShipping
                              ? variantShipping.shippingNote
                              : routeProduct.shippingNote,
                            warranty: activeVariant.warranty,
                            image: activeVariant.image,
                            images: activeVariant.images,
                          }
                        : routeProduct;
                      addToCart(itemToCart, routeQty);
                      setCartOpen(true);
                    }}
                    className={`flex-1 min-w-[220px] py-3.5 px-5 rounded-xl font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      isNightGarageRoute
                        ? 'gta-neon-pulse-btn bg-gradient-to-r from-[#ff2fb3] via-[#c026d3] to-[#6d28d9] hover:brightness-110 text-white font-extrabold'
                        : 'bg-amber-400 hover:bg-amber-300 text-neutral-950'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Ajouter au panier ({formatEuro(displayedPrice * routeQty)})</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      })()}

      {/* 1. Storefront Hero Banner */}
      <section className="relative z-20 rounded-3xl border border-amber-400/35 bg-neutral-900 shadow-2xl">
        <div className="absolute inset-0 z-0 rounded-3xl overflow-hidden">
          <img
            src={outillageHeroImg}
            alt="Sélection d'outillage professionnel et bricolage tous domaines WAM Auto"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center brightness-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-950/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-neutral-950/40" />
        </div>

        <FestiveGarlandBar className="relative z-10 opacity-90 rounded-t-3xl" />
        <FestiveCornerOrnament className="absolute top-0 right-0 w-44 h-28 z-10 opacity-85" />

        <div className="relative z-10 px-5 pb-7 pt-3 sm:px-10 sm:pb-10 sm:pt-4 lg:px-12 lg:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-400 font-semibold">
              <TreePine className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Édition Noël · Boutique Outillage Tous Domaines</span>
              <span aria-hidden="true" className="text-neutral-600">·</span>
              <span className="text-neutral-300">Particuliers &amp; Professionnels</span>
            </div>

            {routeProduct && !activeProduct ? (
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-[1.1] text-balance">
                Vente d’Outillage <span className="text-gold-gradient">Tous Domaines</span>
              </h2>
            ) : (
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-[1.1] text-balance">
                Vente d’Outillage <span className="text-gold-gradient">Tous Domaines</span>
              </h1>
            )}

            {/* Prominent Hero Search Bar — first element directly under H1 */}
            <form
              ref={heroSearchRef}
              onSubmit={handleHeroSearchSubmit}
              className="relative max-w-2xl"
              role="search"
              aria-label="Rechercher un produit dans le catalogue outillage"
            >
              <div className="flex items-center bg-neutral-950/95 backdrop-blur-md border-2 border-amber-400/60 focus-within:border-amber-400 rounded-xl shadow-[0_10px_30px_-10px_rgba(251,191,36,0.28)] transition-colors">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 ml-3.5 sm:ml-4 shrink-0 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => {
                    if (searchQuery.trim()) setHeroSearchOpen(true);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    setHeroSearchOpen(val.trim().length > 0);
                  }}
                  placeholder="Rechercher une servante, un outil, une marque ou une réf."
                  aria-label="Rechercher un outillage"
                  className="w-full bg-transparent px-3 py-3.5 text-sm text-white placeholder-neutral-400 focus:outline-none min-w-0 [&::-webkit-search-cancel-button]:appearance-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setHeroSearchOpen(false);
                    }}
                    aria-label="Effacer la recherche"
                    className="p-2 text-neutral-400 hover:text-white cursor-pointer shrink-0 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="m-1.5 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  Rechercher
                </button>
              </div>

              {/* Live Instant Results Dropdown */}
              {heroSearchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-2xl bg-neutral-950 border border-neutral-800 shadow-2xl overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-neutral-800/80 flex items-center justify-between gap-2 text-xs text-neutral-400">
                    <span>
                      <strong className="text-white tabular-nums">{globalSearchResults.length}</strong>{' '}
                      résultat{globalSearchResults.length > 1 ? 's' : ''} pour « {searchQuery.trim()} »
                    </span>
                    <button
                      type="button"
                      onClick={() => setHeroSearchOpen(false)}
                      className="text-neutral-400 hover:text-white cursor-pointer text-xs"
                    >
                      Fermer
                    </button>
                  </div>

                  {globalSearchResults.length === 0 ? (
                    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-neutral-400">
                        Aucun produit trouvé pour « {searchQuery.trim()} ». Essayez un autre mot-clé ou demandez-nous cette référence.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setHeroSearchOpen(false);
                          scrollToSection('demande-outillage-specifique');
                        }}
                        className="px-3.5 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Demander cet outil
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="divide-y divide-neutral-900 max-h-80 overflow-y-auto">
                        {globalSearchResults.slice(0, 6).map((item) => {
                          const hasImg = Boolean(item.image);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setHeroSearchOpen(false);
                                openProductModal(item, 0);
                              }}
                              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-neutral-900/90 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`w-11 h-11 rounded-lg border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center ${
                                    item.isPack || hasImg ? 'bg-white' : 'bg-[#121318]'
                                  }`}
                                >
                                  {item.isPack ? (
                                    <div className="w-full h-full p-0.5 flex items-center justify-center">
                                      <PackVisual pack={item} compact />
                                    </div>
                                  ) : hasImg ? (
                                    <img
                                      src={item.image}
                                      alt={`${item.name} - ${item.brand} Réf. ${item.sku}`}
                                      loading="lazy"
                                      decoding="async"
                                      referrerPolicy="no-referrer"
                                      onError={handleProductImageError}
                                      className="w-full h-full object-contain p-1"
                                    />
                                  ) : (
                                    <Wrench className="w-4 h-4 text-neutral-500" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-semibold text-white truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-[11px] text-neutral-400 truncate">
                                    {item.brand}
                                    <span aria-hidden="true" className="mx-1.5 text-neutral-600">·</span>
                                    {item.sku}
                                    <span aria-hidden="true" className="mx-1.5 text-neutral-600">·</span>
                                    {item.domain}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs sm:text-sm font-bold text-amber-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                                {formatEuro(item.price)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="px-4 py-2.5 bg-neutral-900/70 border-t border-neutral-800/80 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-neutral-400">
                          Cliquez sur un article pour voir sa fiche complète
                        </span>
                        <button
                          type="button"
                          onClick={() => handleHeroSearchSubmit()}
                          className="text-xs font-semibold text-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Voir tout dans le catalogue ({globalSearchResults.length})
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </form>

            <p className="text-sm sm:text-base text-neutral-300 max-w-2xl leading-relaxed">
              Équipez-vous pour <strong className="text-white">tous types de travaux</strong> : mécanique automobile, bricolage, bâtiment, électroportatif, électricité, plomberie, jardinage et atelier. Recherchez et filtrez facilement par <strong className="text-white">marque, produit et domaine</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-neutral-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Matériel sélectionné &amp; garanti</span>
              </span>
              <span aria-hidden="true" className="text-neutral-700">·</span>
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-emerald-400" />
                <span>Remise en main propre Métropole Lilloise (0€) ou expédition</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('offres-noel')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-xs font-bold text-neutral-950 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Offres de Noël (-5 % &amp; Relais 0 €)</span>
              </button>
              {nonNightGarageNoelPacks.length > 0 && (
                <button
                  type="button"
                  onClick={() => scrollToSection('packs-lots')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-neutral-900/90 hover:bg-neutral-800 border border-amber-400/40 text-xs font-semibold text-amber-300 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Package className="w-3.5 h-3.5 text-amber-400" />
                  <span>Packs de Noël ({nonNightGarageNoelPacks.length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => scrollToSection('sav-garanties')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold text-neutral-200 cursor-pointer transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>SAV &amp; Garanties</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('demande-outillage-specifique')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold text-neutral-200 cursor-pointer transition-colors whitespace-nowrap"
              >
                <ClipboardList className="w-3.5 h-3.5 text-amber-400" />
                <span>Demander un outil spécifique</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end justify-end">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs tracking-wide transition-all shadow-lg shadow-amber-500/20 cursor-pointer whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4 text-neutral-950" />
              <span>Mon panier</span>
              <span className="px-2 py-0.5 rounded-md bg-neutral-950 text-amber-400 font-mono text-xs tabular-nums">
                {totalItemsInCart}
              </span>
            </button>

            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold text-neutral-200 transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>Conseil outil : {COMPANY_INFO.phoneFormatted}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 1.5 OPÉRATION NIGHT GARAGE — GTA 6 OFFERT */}
      <GtaPromoBanner
        id="gta6-offert"
        location="outillage"
        onSelectPack={(packId) => {
          const nightPack = TOOLS_CATALOG.find((p) => p.id === packId);
          if (nightPack) {
            openProductModal(nightPack, 0);
          } else {
            scrollToSection('packs-lots');
          }
        }}
        onViewPacksContent={() => {
          scrollToSection('packs-lots');
        }}
      />

      {/* 1A. OPÉRATION NOËL WAM AUTO — CALL TO ACTION & LIVRAISON POINT RELAIS 150 €* */}
      <section
        id="offres-noel"
        className="scroll-mt-24 relative rounded-3xl border border-amber-400/50 bg-gradient-to-br from-[#160b0e] via-[#0e1511] to-neutral-950 p-6 sm:p-8 lg:p-10 pt-8 sm:pt-10 overflow-hidden shadow-2xl space-y-6"
      >
        <FestiveGarlandBar className="absolute top-0 left-0 right-0 z-20" />
        <FestiveCornerOrnament className="absolute top-0 right-0 w-48 h-32 opacity-95" />
        <FestiveCornerOrnament flip className="hidden lg:block absolute top-0 left-0 w-44 h-28 opacity-75" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-neutral-800/80 pb-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <TreePine className="w-4 h-4 text-emerald-400 shrink-0" />
              <Snowflake className="w-3.5 h-3.5 shrink-0" />
              <span>Opération Noël WAM Auto · Du 1er au 31 décembre</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight text-balance">
              Faites plaisir avec du matériel pro : <span className="text-gold-gradient">Offres de Noël</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Commandez avant le <strong className="text-white">18 décembre</strong> pour une livraison garantie avant Noël via Mondial Relay, ou jusqu’au <strong className="text-white">23 décembre</strong> sur la Métropole Lilloise (livraison 0 €).
            </p>
          </div>

          <div className="shrink-0 p-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/40 space-y-1 max-w-sm">
            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400">
              <Truck className="w-4 h-4 shrink-0" />
              <span>Point Relais Mondial Relay OFFERT dès 150 €*</span>
            </div>
            <p className="text-[11px] text-neutral-300 leading-snug">
              Déduit automatiquement dans votre panier dès <strong className="text-white tabular-nums">150 €*</strong> d’achat (*colis jusqu’à 30 kg emballés, hors colis &gt; 30 kg emballés).
            </p>
          </div>
        </div>

        {/* 4 Key Holiday Perks */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => scrollToSection('packs-lots')}
            className="text-left p-4 rounded-2xl bg-neutral-950/85 hover:bg-neutral-900 border border-amber-400/35 hover:border-amber-400 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase text-red-400 block">
                Jusqu’à -69 €
              </span>
              <h3 className="font-display font-bold text-sm text-white">
                {nonNightGarageNoelPacks.length} Packs de Noël
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Lots prêts à offrir : démarrage hiver, EPI, signalisation, déneigement, soudure, vidange...
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 group-hover:translate-x-0.5 transition-transform">
              <span>Voir les packs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedDomain('all');
              setOnlyPacks(false);
              setPriceRange('under-30');
              scrollToSection('catalogue-grille');
            }}
            className="text-left p-4 rounded-2xl bg-neutral-950/85 hover:bg-neutral-900 border border-neutral-800 hover:border-amber-400/50 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase text-amber-400 block">
                Dès 2,90 €
              </span>
              <h3 className="font-display font-bold text-sm text-white">
                Idées cadeaux &lt; 30 € &amp; &lt; 60 €
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Bonnet LED, gants, lampes, essuie-glaces, aérosols Karzhan &amp; WD-40, ampoules Osram...
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                <span>Filtrer &lt; 30 €</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedDomain('all');
              setOnlyPacks(false);
              setPriceRange('free-relay-150');
              scrollToSection('catalogue-grille');
            }}
            className="text-left p-4 rounded-2xl bg-neutral-950/85 hover:bg-neutral-900 border border-emerald-500/35 hover:border-emerald-400 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase text-emerald-400 block">
                Livraison 0 €
              </span>
              <h3 className="font-display font-bold text-sm text-white">
                Point Relais offert ≥ 150 €*
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                + <strong className="text-white">-5 % supplémentaires</strong> dès <strong className="text-white">300 €</strong> + test batterie offert sur la MEL.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 group-hover:translate-x-0.5 transition-transform">
              <span>Voir les articles éligibles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPrefillRequestTool('Carte cadeau virtuelle WAM Auto (25 € / 50 € / 100 €)');
              scrollToSection('demande-outillage-specifique');
            }}
            className="text-left p-4 rounded-2xl bg-neutral-950/85 hover:bg-neutral-900 border border-neutral-800 hover:border-amber-400/50 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase text-amber-400 block">
                Envoi par e-mail · Valable 1 an
              </span>
              <h3 className="font-display font-bold text-sm text-white">
                Cartes cadeaux virtuelles
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Montants <strong className="text-white">25 € · 50 € · 100 €</strong> (carte numérique) utilisables sur tout l’outillage, le diagnostic et l’entretien auto.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 group-hover:translate-x-0.5 transition-transform">
              <span>Commander une carte virtuelle</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {/* Fast Budget Strip CTA */}
        <div className="relative z-10 pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-neutral-300 font-semibold">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>Accès rapide par budget cadeau :</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedDomain('all');
                setOnlyPacks(false);
                setPriceRange('under-30');
                scrollToSection('catalogue-grille');
              }}
              className="px-3 py-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-amber-400/50 text-neutral-200 font-medium cursor-pointer transition-colors whitespace-nowrap"
            >
              Moins de 30 €
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDomain('all');
                setOnlyPacks(false);
                setPriceRange('under-60');
                scrollToSection('catalogue-grille');
              }}
              className="px-3 py-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-amber-400/50 text-neutral-200 font-medium cursor-pointer transition-colors whitespace-nowrap"
            >
              Moins de 60 €
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDomain('all');
                setOnlyPacks(false);
                setPriceRange('free-relay-150');
                scrollToSection('catalogue-grille');
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-semibold cursor-pointer transition-colors whitespace-nowrap"
            >
              Point Relais offert (≥ 150 €*)
            </button>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('packs-lots')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Explorer les {nonNightGarageNoelPacks.length} Packs de Noël</span>
          </button>
        </div>

        <p className="relative z-10 text-[11px] text-neutral-400 pt-1">
          * Offre Point Relais offert dès 150 € valable sur tous les colis Mondial Relay jusqu’à 30 kg emballés (+10 % emballage inclus, hors colis &gt; 30 kg emballés).
        </p>
      </section>

      {/* 1B. Featured Packs & Lots Spotlight */}
      <ToolPacksSection
        packs={nonNightGarageNoelPacks}
        justAddedId={justAddedId}
        onViewProduct={(product, imageIdx = 0) => {
          setActiveProduct(product);
          setActiveModalImageIdx(imageIdx);
          setModalQty(1);
        }}
        onAddToCart={addToCart}
        onOpenProductCart={handleOpenProductCart}
        formatEuro={formatEuro}
      />

      {/* 2. Search Bar, Domain Tabs & Toolbar */}
      <section id="catalogue-produits" className="scroll-mt-24 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              scrollToSection('catalogue-grille');
            }}
            className="relative flex-1 max-w-2xl"
          >
            <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un outil, une marque, un produit, un domaine ou une référence..."
              aria-label="Filtrer le catalogue d'outillage"
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-amber-400 rounded-xl pl-11 pr-10 py-3 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors [&::-webkit-search-cancel-button]:appearance-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Effacer la recherche"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Right Controls: Sort + Mobile Filter Toggle + Cart Button */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="lg:hidden flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-semibold text-neutral-200 hover:border-neutral-700 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span>Filtres{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Trier les produits"
              className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-neutral-200 font-medium focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="featured">Tri : Sélection WAM Auto</option>
              <option value="price-asc">Prix : croissant</option>
              <option value="price-desc">Prix : décroissant</option>
              <option value="name-asc">Nom : A à Z</option>
            </select>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold text-white cursor-pointer transition-colors"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
              <span>Mon panier</span>
              <span className="font-mono text-amber-400 tabular-nums">({totalItemsInCart})</span>
            </button>
          </div>
        </div>

        {/* Interactive Domain Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedDomain('all');
              setOnlyPacks(false);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedDomain === 'all' && !onlyPacks
                ? 'bg-amber-400 text-neutral-950 font-bold'
                : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            Tous les domaines{TOOLS_CATALOG.length > 0 ? ` (${TOOLS_CATALOG.length})` : ''}
          </button>
          {packProducts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setOnlyPacks((prev) => !prev);
                setSelectedDomain('all');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyPacks
                  ? 'bg-amber-400 text-neutral-950 font-bold'
                  : 'bg-neutral-900 border border-amber-400/40 text-amber-300 hover:bg-neutral-800'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Packs &amp; Lots ({packProducts.length})</span>
            </button>
          )}
          {(TOOLS_CATALOG.length > 0
            ? activeDomainsInCatalog
            : TOOL_DOMAINS.map((name) => ({ name, count: 0 }))
          ).map((domain) => (
            <button
              key={domain.name}
              type="button"
              onClick={() => {
                setSelectedDomain(domain.name);
                setOnlyPacks(false);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedDomain === domain.name && !onlyPacks
                  ? 'bg-amber-400 text-neutral-950 font-bold'
                  : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800 hover:text-white'
              }`}
            >
              {domain.name}{TOOLS_CATALOG.length > 0 ? ` (${domain.count})` : ''}
            </button>
          ))}
        </div>

        {/* Mobile Collapsible Filters */}
        {mobileFiltersOpen && (
          <div className="lg:hidden p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800">
            <FilterPanelContent />
          </div>
        )}
      </section>

      {/* 3. Main Catalog Layout: Sidebar Filters + 3-Col Product Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl bg-neutral-900/60 border border-neutral-800 p-5 sticky top-24">
          <FilterPanelContent />
        </aside>

        {/* Product Grid Area */}
        <div id="catalogue-grille" className="lg:col-span-9 scroll-mt-24 space-y-5">
          {/* Active filter summary line */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
            <span>
              <strong className="text-white tabular-nums">{filteredProducts.length}</strong>{' '}
              produit{filteredProducts.length > 1 ? 's' : ''} trouvé{filteredProducts.length > 1 ? 's' : ''} sur{' '}
              <span className="tabular-nums">{TOOLS_CATALOG.length}</span>
            </span>

            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-neutral-900 border border-amber-400/40 text-amber-300 hover:text-white cursor-pointer"
                  >
                    <span>Recherche : « {searchQuery.trim()} »</span>
                    <X className="w-3 h-3 text-amber-400" />
                  </button>
                )}
                {onlyPacks && (
                  <button
                    type="button"
                    onClick={() => setOnlyPacks(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-neutral-900 border border-amber-400/40 text-amber-300 hover:text-white cursor-pointer"
                  >
                    <span>Packs &amp; Lots uniquement</span>
                    <X className="w-3 h-3 text-amber-400" />
                  </button>
                )}
                {priceRange !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setPriceRange('all')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-neutral-900 border border-amber-400/40 text-amber-300 hover:text-white cursor-pointer"
                  >
                    <span>
                      {priceRange === 'under-30'
                        ? 'Budget < 30 €'
                        : priceRange === 'under-60'
                          ? 'Budget < 60 €'
                          : priceRange === '50-150'
                            ? 'Budget 50 – 150 €'
                            : priceRange === 'over-150'
                              ? 'Budget > 150 €'
                              : 'Point Relais offert (≥ 150 €*)'}
                    </span>
                    <X className="w-3 h-3 text-amber-400" />
                  </button>
                )}
                {selectedBrands.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => toggleBrand(b)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-700 text-neutral-200 hover:text-white cursor-pointer"
                  >
                    <span>Marque: {b}</span>
                    <X className="w-3 h-3 text-neutral-400" />
                  </button>
                ))}
                {selectedProductTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleProductType(t)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-700 text-neutral-200 hover:text-white cursor-pointer"
                  >
                    <span>Produit: {t}</span>
                    <X className="w-3 h-3 text-neutral-400" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Empty State */}
          {TOOLS_CATALOG.length === 0 ? (
            <div className="rounded-3xl border border-neutral-800 bg-neutral-900/50 p-10 sm:p-14 text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="font-display font-bold text-xl text-white">
                  Catalogue outillage en cours d’ajout
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  Notre boutique en ligne accueille très prochainement l’ensemble de nos références pour <strong className="text-neutral-200">tous les domaines</strong> (mécanique, bricolage, bâtiment, électricité, plomberie, électroportatif, jardinage, atelier). Besoin d’un outil dès aujourd’hui ? Contactez-nous directement pour connaître nos disponibilités et tarifs.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={`tel:${COMPANY_INFO.phone}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                  <span>Appeler ({COMPANY_INFO.phoneFormatted})</span>
                </a>
                <a
                  href={`https://wa.me/33782993591?text=${encodeURIComponent(
                    'Bonjour WAM Auto, je recherche un outillage spécifique.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Demander sur WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection('demande-outillage-specifique')}
                  className="px-5 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs cursor-pointer"
                >
                  Formulaire de demande
                </button>
              </div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-neutral-800 bg-neutral-900/50 p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="font-display font-bold text-lg text-white">
                  {searchQuery.trim()
                    ? `Aucun résultat pour « ${searchQuery.trim()} »`
                    : 'Aucun outillage ne correspond à ces critères'}
                </h3>
                <p className="text-xs text-neutral-400">
                  Modifiez votre recherche, élargissez la tranche de prix ou réinitialisez les filtres actifs. Vous cherchez une référence précise non listée ? Contactez-nous directement.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs cursor-pointer"
                >
                  Réinitialiser les filtres
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('demande-outillage-specifique')}
                  className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs cursor-pointer"
                >
                  Demander une référence spécifique
                </button>
              </div>
            </div>
          ) : (
            /* Uniform Product Grid */
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.slice(0, visibleCount).map((product) => {
                const isAdded = justAddedId === product.id;
                const showImage = Boolean(product.image);
                const isNightGarageCard = isGtaPromoPackId(product.id);

                return (
                  <article
                    key={product.id}
                    className={`group rounded-2xl bg-neutral-900/70 border overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                      isNightGarageCard
                        ? 'border-[#ff2fb3]/80 hover:border-[#22e4ff] shadow-[0_0_24px_rgba(255,47,179,0.22)]'
                        : isPackProduct(product)
                          ? 'border-amber-400/40 hover:border-amber-400/70'
                          : 'border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    {/* 4:3 Image / Studio Card */}
                    <div
                      onClick={() => openProductModal(product, 0)}
                      className={`aspect-[4/3] w-full overflow-hidden cursor-pointer relative flex items-center justify-center ${
                        product.isPack
                          ? 'bg-white p-2 sm:p-2.5'
                          : showImage && product.imageFit === 'contain'
                            ? 'bg-white p-3'
                            : 'bg-[#121318]'
                      }`}
                    >
                      {product.isPack ? (
                        <div className="h-full aspect-square mx-auto group-hover:scale-103 transition-transform duration-300">
                          <PackVisual pack={product} />
                        </div>
                      ) : showImage ? (
                        <img
                          src={product.image}
                          alt={`${product.name} - ${product.brand} Réf. ${product.sku}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={handleProductImageError}
                          className={`w-full h-full object-center group-hover:scale-103 transition-transform duration-300 ${
                            product.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                          }`}
                        />
                      ) : (
                        renderSvgIllustration(product)
                      )}
                    </div>

                    {/* Product Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        {/* Unboxed Metadata Line */}
                        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-neutral-400 font-semibold truncate">
                          <span className="text-amber-400">{product.brand}</span>
                          <span aria-hidden="true" className="text-neutral-600">·</span>
                          <span className="truncate">{product.domain}</span>
                          {isPackProduct(product) && (
                            <>
                              <span aria-hidden="true" className="text-neutral-600">·</span>
                              <span className="text-emerald-400 shrink-0">Offre Pack</span>
                            </>
                          )}
                        </div>

                        <h2 className="font-display font-semibold text-base text-white leading-snug">
                          <a
                            href={pageToPath('outillage', product.id)}
                            onClick={(e) => {
                              e.preventDefault();
                              openProductModal(product, 0);
                            }}
                            className="hover:text-amber-300 transition-colors"
                          >
                            {product.name}
                          </a>
                        </h2>

                        <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                          {product.shortDesc}
                        </p>

                        <div className="text-[11px] text-neutral-500 flex items-center gap-1.5 pt-0.5 flex-wrap">
                          <span>{product.productType}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{product.sku}</span>
                          {product.weightKg !== undefined && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-neutral-400">{formatWeightKg(product.weightKg)}</span>
                            </>
                          )}
                          {product.documents && product.documents.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => openProductModal(product, 0)}
                                className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
                              >
                                <FileText className="w-3 h-3" />
                                <span>{product.documents.length} PDF</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-neutral-800/80 space-y-3">
                        <div className="space-y-1">
                          <div className="flex items-baseline justify-between">
                            <div className="flex items-baseline gap-2">
                              <span className="font-display font-bold text-xl text-white tabular-nums">
                                {product.variants && product.variants.length > 0
                                  ? `Dès ${formatEuro(product.price)}`
                                  : formatEuro(product.price)}
                              </span>
                              {product.originalPrice && (
                                <span className="text-xs text-neutral-500 line-through tabular-nums">
                                  {formatEuro(product.originalPrice)}
                                </span>
                              )}
                            </div>
                            <span
                              className={`text-[11px] font-medium ${
                                product.inStock ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {product.stockLabel || (product.inStock ? 'En stock' : 'Sur commande')}
                            </span>
                          </div>

                          {isNightGarageCard && (
                            <div className="pt-1">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1a0633] border border-[#ff2fb3]/60 text-[#ff9ce0] text-[10px] font-bold tracking-wide">
                                🎮 GTA 6 offert avec ce pack
                              </span>
                            </div>
                          )}

                          {(() => {
                            const cardWeightShipping =
                              typeof product.weightKg === 'number' && product.weightKg > 0
                                ? calculateShippingFromProductWeight(product)
                                : null;
                            const cardRelayPrice = cardWeightShipping
                              ? cardWeightShipping.relayPrice
                              : product.shippingRelayPrice;
                            const cardHomePrice = cardWeightShipping
                              ? cardWeightShipping.homePrice
                              : product.shippingHomePrice;
                            const cardShippingNote = cardWeightShipping
                              ? cardWeightShipping.hasCocolis
                                ? cardWeightShipping.hasMondialRelay
                                  ? `+ Cocolis (${formatWeightKg(cardWeightShipping.cocolisWeightKg)}, devis 24 h)`
                                  : COCOLIS_SHIPPING_NOTE
                                : undefined
                              : product.shippingNote
                                ? COCOLIS_SHIPPING_NOTE
                                : undefined;
                            const mrParcelCount = cardWeightShipping?.mondialRelayParcelCount ?? 0;

                            if (
                              cardRelayPrice === undefined &&
                              cardHomePrice === undefined &&
                              !cardShippingNote
                            ) {
                              return null;
                            }

                            return (
                              <p className="text-[11px] text-neutral-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                <Truck className="w-3 h-3 text-amber-400 shrink-0" />
                                {cardRelayPrice !== undefined && (
                                  <>
                                    <span>
                                      Point Relais{mrParcelCount > 1 ? ` (${mrParcelCount} colis)` : ''} :{' '}
                                      {cardRelayPrice === 0 || product.price >= 150 ? (
                                        <strong className="text-emerald-400">OFFERT (≥ 150 €*)</strong>
                                      ) : (
                                        <strong className="text-neutral-200 tabular-nums">
                                          {formatEuro(cardRelayPrice)}
                                        </strong>
                                      )}
                                    </span>
                                    {cardHomePrice !== undefined && (
                                      <>
                                        <span aria-hidden="true" className="text-neutral-600">
                                          ·
                                        </span>
                                        <span>
                                          Domicile{mrParcelCount > 1 ? ` (${mrParcelCount} colis)` : ''} :{' '}
                                          <strong className="text-neutral-200 tabular-nums">
                                            {formatEuro(cardHomePrice)}
                                          </strong>
                                        </span>
                                      </>
                                    )}
                                  </>
                                )}
                                {cardShippingNote && (
                                  <>
                                    {cardRelayPrice !== undefined && (
                                      <span aria-hidden="true" className="text-neutral-600">
                                        ·
                                      </span>
                                    )}
                                    <span className="text-amber-300 font-medium">{cardShippingNote}</span>
                                  </>
                                )}
                              </p>
                            );
                          })()}
                        </div>

                        <div className="space-y-2">
                          {product.variants && product.variants.length > 0 ? (
                            <>
                              <button
                                type="button"
                                onClick={() => openProductModal(product, 0)}
                                className="w-full py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                                <span>Personnaliser ({product.variants.length} versions)</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setCartOpen(true)}
                                aria-label={`Ouvrir mon panier`}
                                className="w-full py-2.5 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-amber-400/40 hover:border-amber-400 text-xs font-semibold text-amber-300 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <ShoppingCart className="w-4 h-4 text-amber-400" />
                                <span>Mon panier</span>
                              </button>
                            </>
                          ) : (
                            <>
                              <div className="grid grid-cols-5 gap-2">
                                <button
                                  type="button"
                                  onClick={() => openProductModal(product, 0)}
                                  className="col-span-2 py-2.5 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold text-neutral-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <Eye className="w-3.5 h-3.5 text-neutral-400" />
                                  <span>Détails</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => addToCart(product, 1)}
                                  className={`col-span-3 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                                    isAdded
                                      ? 'bg-emerald-500 text-neutral-950'
                                      : 'bg-amber-400 hover:bg-amber-300 text-neutral-950'
                                  }`}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                      <span>Ajouté</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                                      <span>Ajouter</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleOpenProductCart(product)}
                                aria-label={`Ouvrir mon panier pour ${product.name}`}
                                className="w-full py-2.5 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-amber-400/40 hover:border-amber-400 text-xs font-semibold text-amber-300 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <ShoppingCart className="w-4 h-4 text-amber-400" />
                                <span>Mon panier</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
              </div>

              {filteredProducts.length > visibleCount && (
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 24)}
                    className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs cursor-pointer transition-colors"
                  >
                    Afficher plus ({Math.min(24, filteredProducts.length - visibleCount)} suivants sur {filteredProducts.length - visibleCount} restants)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredProducts.length)}
                    className="px-5 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-semibold text-xs cursor-pointer transition-colors"
                  >
                    Tout afficher ({filteredProducts.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 4. Service Après-Vente & Garanties Fabricant */}
      <ToolSavSection />

      {/* 5. Formulaire de Demande d’Outillage Spécifique */}
      <SpecificToolRequestSection prefillTool={prefillRequestTool} />

      {/* ========================================================= */}
      {/* PRODUCT DETAIL MODAL (PDP)                                */}
      {/* ========================================================= */}
      {activeProduct && (() => {
        const isNightGarageModal = isGtaPromoPackId(activeProduct.id);
        return (
        <div
          className={`fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4 ${
            isNightGarageModal ? 'bg-[#12031f]/85' : 'bg-black/80'
          }`}
          onClick={closeProductModal}
        >
          <div
            className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl ${
              isNightGarageModal
                ? 'border-[#ff2fb3]/60 bg-gradient-to-br from-[#2d0b55] via-[#1a0633] to-[#12031f] shadow-[0_24px_60px_-15px_rgba(255,47,179,0.4)]'
                : 'bg-neutral-950 border-neutral-800'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {isNightGarageModal && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 14% 16%, rgba(255, 47, 179, 0.25) 0%, transparent 45%), radial-gradient(circle at 88% 22%, rgba(34, 228, 255, 0.18) 0%, transparent 42%)',
                }}
              />
            )}

            {isNightGarageModal && (
              <div className="relative z-10 px-4 sm:px-6 py-3 bg-[#2d0b55]/80 border-b border-[#ff2fb3]/45 flex flex-wrap items-center justify-between gap-2 pr-12">
                <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                  🎮 GTA 6 offert avec ce pack (PS5 ou Xbox, valeur 79,99 €)
                </span>
                <span className="text-[11px] font-bold text-[#22e4ff]">
                  Édition Night Garage · Non cumulable avec -5 %
                </span>
              </div>
            )}

            {(() => {
              const isPackModal = Boolean(activeProduct.isPack);
              const existingGallery =
                activeVariant && activeVariant.images.length > 0
                  ? activeVariant.images
                  : activeProduct.images && activeProduct.images.length > 0
                    ? activeProduct.images
                    : activeProduct.image
                      ? [activeProduct.image]
                      : [];
              const totalSlides = isPackModal ? 1 + existingGallery.length : existingGallery.length;
              const safeImgIdx = Math.min(activeModalImageIdx, Math.max(0, totalSlides - 1));
              const currentImg = isPackModal
                ? safeImgIdx > 0
                  ? existingGallery[safeImgIdx - 1]
                  : null
                : existingGallery[safeImgIdx] || activeVariant?.image || activeProduct.image;
              const showingPackVisual = isPackModal && safeImgIdx === 0;
              const displayedSku = activeVariant ? activeVariant.sku : activeProduct.sku;
              const displayedPrice = activeVariant ? activeVariant.price : activeProduct.price;
              const displayedWarranty = activeVariant ? activeVariant.warranty : activeProduct.warranty;

              return (
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-12">
                  {/* Left Image & Gallery */}
                  <div
                    className={`md:col-span-5 flex flex-col justify-between relative ${
                      isNightGarageModal
                        ? 'bg-[#2d0b55]/45 p-4 sm:p-5 border-b md:border-b-0 md:border-r border-[#ff2fb3]/30'
                        : showingPackVisual ||
                            (currentImg && activeProduct.imageFit === 'contain')
                          ? 'bg-white p-4 sm:p-5'
                          : 'bg-[#121318]'
                    }`}
                  >
                    <div className="flex-1 flex items-center justify-center min-h-[260px] md:min-h-[340px]">
                      {showingPackVisual ? (
                        <div className="w-full max-w-[330px] sm:max-w-[360px] mx-auto">
                          <PackVisual pack={activeProduct} />
                        </div>
                      ) : currentImg ? (
                        <div
                          className={
                            isNightGarageModal
                              ? 'w-full rounded-2xl bg-white p-3 shadow-lg flex items-center justify-center'
                              : 'w-full h-full flex items-center justify-center'
                          }
                        >
                          <img
                            src={currentImg}
                            alt={`${activeProduct.name} - ${activeProduct.brand} Réf. ${displayedSku}`}
                            loading="eager"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={handleProductImageError}
                            className={`w-full h-full max-h-[340px] object-center ${
                              activeProduct.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                            }`}
                          />
                        </div>
                      ) : (
                        renderSvgIllustration(activeProduct)
                      )}
                    </div>

                    {((isPackModal && existingGallery.length > 0) ||
                      (!isPackModal && existingGallery.length > 1)) && (
                      <div
                        className={`flex flex-wrap items-center justify-center gap-2 pt-3 border-t mt-3 ${
                          isNightGarageModal
                            ? 'border-[#ff2fb3]/35 bg-[#2d0b55]/60 rounded-xl p-2.5'
                            : 'border-neutral-200/80'
                        }`}
                      >
                        {isPackModal && (
                          <button
                            type="button"
                            onClick={() => setActiveModalImageIdx(0)}
                            aria-label={`Visuel principal du pack ${activeProduct.name}`}
                            className={`w-14 h-14 rounded-lg overflow-hidden border-2 p-0.5 bg-white cursor-pointer transition-all ${
                              safeImgIdx === 0
                                ? isNightGarageModal
                                  ? 'border-[#ff2fb3] ring-2 ring-[#22e4ff]/40'
                                  : 'border-amber-500 ring-2 ring-amber-400/30'
                                : 'border-neutral-200 opacity-70 hover:opacity-100'
                            }`}
                          >
                            <PackVisual pack={activeProduct} compact />
                          </button>
                        )}
                        {existingGallery.map((imgUrl, idx) => {
                          const targetIdx = isPackModal ? idx + 1 : idx;
                          return (
                            <button
                              key={`${imgUrl}-${idx}`}
                              type="button"
                              onClick={() => setActiveModalImageIdx(targetIdx)}
                              className={`w-14 h-14 rounded-lg overflow-hidden border-2 p-1 bg-white cursor-pointer transition-all ${
                                safeImgIdx === targetIdx
                                  ? isNightGarageModal
                                    ? 'border-[#ff2fb3] ring-2 ring-[#22e4ff]/40'
                                    : 'border-amber-500 ring-2 ring-amber-400/30'
                                  : 'border-neutral-200 opacity-70 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={imgUrl}
                                alt={`${activeProduct.name} - ${activeProduct.brand} Réf. ${displayedSku} vue ${idx + 1}`}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={handleProductImageError}
                                className="w-full h-full object-contain"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Details */}
                  <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div
                          className={`text-xs space-x-1.5 ${
                            isNightGarageModal ? 'text-pink-100/80' : 'text-neutral-400'
                          }`}
                        >
                          <span
                            className={`font-bold uppercase ${
                              isNightGarageModal ? 'text-[#22e4ff]' : 'text-amber-400'
                            }`}
                          >
                            {activeProduct.brand}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{activeProduct.domain}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono font-semibold ${
                              isNightGarageModal ? 'text-white' : 'text-neutral-300'
                            }`}
                          >
                            {displayedSku}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={closeProductModal}
                          aria-label="Fermer la fiche produit"
                          className={`p-1.5 rounded-lg cursor-pointer shrink-0 border ${
                            isNightGarageModal
                              ? 'bg-[#2d0b55]/70 border-[#ff2fb3]/40 text-pink-100 hover:text-white'
                              : 'bg-neutral-900 border-transparent text-neutral-400 hover:text-white'
                          }`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div>
                        <h2
                          className={`font-display font-extrabold text-xl sm:text-2xl text-white ${
                            isNightGarageModal ? 'gta-neon-title' : ''
                          }`}
                        >
                          {activeProduct.name}
                        </h2>
                        <p
                          className={`text-xs mt-1 ${
                            isNightGarageModal ? 'text-pink-100/85' : 'text-neutral-400'
                          }`}
                        >
                          Catégorie :{' '}
                          <strong className={isNightGarageModal ? 'text-white' : 'text-neutral-200'}>
                            {activeProduct.productType}
                          </strong>
                        </p>
                      </div>

                      <div
                        className={`flex items-baseline justify-between py-3 border-y ${
                          isNightGarageModal ? 'border-[#ff2fb3]/40' : 'border-neutral-800'
                        }`}
                      >
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={`font-display font-black text-3xl tabular-nums ${
                              isNightGarageModal ? 'text-[#ff6ec7]' : 'text-amber-400'
                            }`}
                          >
                            {formatEuro(displayedPrice)}
                          </span>
                          {isNightGarageModal && activeProduct.originalPrice && (
                            <span className="text-sm text-purple-200/70 line-through tabular-nums">
                              {formatEuro(activeProduct.originalPrice)}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            isNightGarageModal ? 'text-[#22e4ff]' : 'text-emerald-400'
                          }`}
                        >
                          {activeVariant
                            ? activeVariant.topLabel
                              ? `${activeVariant.versionLabel} · ${activeVariant.topLabel}`
                              : activeVariant.versionLabel
                            : activeProduct.stockLabel || 'En stock'}
                        </span>
                      </div>

                      {/* Interactive Configurator (if product has variants) */}
                      {activeProduct.variants && activeProduct.versionOptions && (
                        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-amber-400/30 space-y-4">
                          <div className="space-y-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 block">
                              {activeProduct.versionOptionLabel ||
                                (activeProduct.topOptions && activeProduct.topOptions.length > 0
                                  ? '1. Version d’équipement :'
                                  : 'Version d’équipement :')}
                            </span>
                            <div
                              className={`grid grid-cols-1 gap-2 ${
                                activeProduct.versionOptions.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                              }`}
                            >
                              {activeProduct.versionOptions.map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedVersionId(opt.id);
                                    setActiveModalImageIdx(0);
                                  }}
                                  className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                                    selectedVersionId === opt.id
                                      ? 'bg-amber-400/15 border-amber-400 text-white'
                                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                                  }`}
                                >
                                  <span className="text-xs font-bold block">{opt.label}</span>
                                  {opt.sublabel && (
                                    <span className="text-[11px] text-neutral-400 block">{opt.sublabel}</span>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>

                          {activeProduct.topOptions && activeProduct.topOptions.length > 0 && (
                            <div className="space-y-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 block">
                                2. Plan de travail :
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {activeProduct.topOptions.map((opt) => (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedTopId(opt.id);
                                      setActiveModalImageIdx(0);
                                    }}
                                    className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                      selectedTopId === opt.id
                                        ? 'bg-amber-400/15 border-amber-400 text-amber-300'
                                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          isNightGarageModal ? 'text-pink-100' : 'text-neutral-300'
                        }`}
                      >
                        {activeVariant?.summary || activeProduct.shortDesc}
                      </p>

                      {activeProduct.longDesc && (
                        <p
                          className={`text-xs leading-relaxed whitespace-pre-line border rounded-xl p-3.5 ${
                            isNightGarageModal
                              ? 'bg-[#2d0b55]/60 border-[#ff2fb3]/40 text-pink-100'
                              : 'bg-neutral-900/60 border-neutral-800/80 text-neutral-400'
                          }`}
                        >
                          {activeProduct.longDesc}
                        </p>
                      )}

                      {/* Module breakdown when an equipped tool version or equipped product is selected */}
                      {(() => {
                        const modulesList = activeVariant?.moduleDetails ?? activeProduct.moduleDetails;
                        if (!modulesList || modulesList.length === 0) return null;
                        return (
                          <div className="space-y-3">
                            <span
                              className={`text-xs font-bold uppercase tracking-wider block ${
                                isNightGarageModal ? 'text-[#ff6ec7]' : 'text-amber-400'
                              }`}
                            >
                              Détail des modules mousse inclus
                              {activeVariant ? ` (${activeVariant.versionLabel})` : ''} :
                            </span>
                            <div className="grid grid-cols-1 gap-2.5">
                              {modulesList.map((mod) => (
                                <div
                                  key={mod.title}
                                  className={`p-3.5 rounded-xl border space-y-1.5 ${
                                    isNightGarageModal
                                      ? 'bg-[#2d0b55]/60 border-[#ff2fb3]/40'
                                      : 'bg-neutral-900/70 border-neutral-800'
                                  }`}
                                >
                                  <h4 className="text-xs font-bold text-white">{mod.title}</h4>
                                  <ul
                                    className={`space-y-1 text-[11px] ${
                                      isNightGarageModal ? 'text-pink-100' : 'text-neutral-300'
                                    }`}
                                  >
                                    {mod.items.map((line, i) => (
                                      <li key={i} className="flex items-start gap-1.5">
                                        <CheckCircle2
                                          className={`w-3 h-3 shrink-0 mt-0.5 ${
                                            isNightGarageModal ? 'text-[#22e4ff]' : 'text-emerald-400'
                                          }`}
                                        />
                                        <span>{line}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      <div
                        className={`space-y-2 ${
                          isNightGarageModal
                            ? 'p-3.5 rounded-2xl bg-[#2d0b55]/60 border border-[#ff2fb3]/40'
                            : ''
                        }`}
                      >
                        <span
                          className={`text-xs font-bold uppercase tracking-wider block ${
                            isNightGarageModal ? 'text-white' : 'text-neutral-300'
                          }`}
                        >
                          Caractéristiques communes :
                        </span>
                        <ul
                          className={`space-y-1.5 text-xs ${
                            isNightGarageModal ? 'text-pink-100' : 'text-neutral-300'
                          }`}
                        >
                          {activeProduct.specs.map((spec, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                  isNightGarageModal ? 'text-[#22e4ff]' : 'text-emerald-400'
                                }`}
                              />
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {activeProduct.documents && activeProduct.documents.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <span
                            className={`text-xs font-bold uppercase tracking-wider block ${
                              isNightGarageModal ? 'text-pink-100' : 'text-neutral-300'
                            }`}
                          >
                            Documents à télécharger
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {activeProduct.documents.map((doc) => (
                              <a
                                key={doc.url}
                                href={doc.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs transition-colors ${
                                  isNightGarageModal
                                    ? 'bg-[#2d0b55]/60 hover:bg-[#2d0b55]/90 border-[#ff2fb3]/40 hover:border-[#22e4ff] text-pink-50'
                                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 hover:border-amber-400/50 text-neutral-200'
                                }`}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <FileText
                                    className={`w-4 h-4 shrink-0 ${
                                      isNightGarageModal ? 'text-[#ff6ec7]' : 'text-amber-400'
                                    }`}
                                  />
                                  <span className="truncate font-medium">{doc.label}</span>
                                </span>
                                <ExternalLink
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isNightGarageModal ? 'text-[#22e4ff]' : 'text-neutral-400'
                                  }`}
                                />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {(() => {
                        const displayedWeightKg = activeVariant?.weightKg ?? activeProduct.weightKg;
                        const computedShipping =
                          displayedWeightKg !== undefined
                            ? calculateShippingFromProductWeight(
                                activeVariant
                                  ? {
                                      sku: activeVariant.sku,
                                      isPack: Boolean(activeProduct.isPack),
                                      weightKg: displayedWeightKg,
                                    }
                                  : activeProduct
                              )
                            : null;
                        const modalRelayPrice = computedShipping
                          ? computedShipping.relayPrice
                          : activeProduct.shippingRelayPrice;
                        const modalHomePrice = computedShipping
                          ? computedShipping.homePrice
                          : activeProduct.shippingHomePrice;
                        const modalShippingNote = computedShipping
                          ? computedShipping.hasCocolis
                            ? computedShipping.hasMondialRelay
                              ? `+ Articles lourds (${formatWeightKg(computedShipping.cocolisWeightKg)}) : Livraison via Cocolis (devis sous 24 h)`
                              : COCOLIS_SHIPPING_NOTE
                            : undefined
                          : activeProduct.shippingNote
                            ? COCOLIS_SHIPPING_NOTE
                            : undefined;

                        return (
                          (activeProduct.compatibility ||
                            displayedWarranty ||
                            displayedWeightKg !== undefined ||
                            modalShippingNote ||
                            modalRelayPrice !== undefined ||
                            modalHomePrice !== undefined) && (
                            <div
                              className={`space-y-1.5 text-xs ${
                                isNightGarageModal
                                  ? 'p-3.5 rounded-2xl bg-[#2d0b55]/60 border border-[#ff2fb3]/40 text-pink-100'
                                  : 'pt-2 text-neutral-400'
                              }`}
                            >
                              {activeProduct.compatibility && (
                                <div>
                                  <strong
                                    className={isNightGarageModal ? 'text-white' : 'text-neutral-200'}
                                  >
                                    Compatibilité :
                                  </strong>{' '}
                                  {activeProduct.compatibility}
                                </div>
                              )}
                              {displayedWeightKg !== undefined && (
                                <div>
                                  <strong
                                    className={isNightGarageModal ? 'text-white' : 'text-neutral-200'}
                                  >
                                    Poids produit :
                                  </strong>{' '}
                                  {formatWeightKg(displayedWeightKg)}
                                  {activeProduct.weightNote ? ` (${activeProduct.weightNote})` : ''}
                                  {computedShipping && (
                                    <span
                                      className={
                                        isNightGarageModal ? 'text-purple-200/80' : 'text-neutral-500'
                                      }
                                    >
                                      {' '}
                                      · ~{formatWeightKg(computedShipping.packedWeightKg)} emballé (+10 %)
                                    </span>
                                  )}
                                </div>
                              )}
                              {displayedWarranty && (
                                <div>
                                  <strong
                                    className={isNightGarageModal ? 'text-white' : 'text-neutral-200'}
                                  >
                                    Garantie :
                                  </strong>{' '}
                                  {displayedWarranty}
                                </div>
                              )}
                              {(modalShippingNote ||
                                modalRelayPrice !== undefined ||
                                modalHomePrice !== undefined) && (
                                <div
                                  className={`pt-1 ${
                                    isNightGarageModal ? 'text-pink-100' : 'text-neutral-300'
                                  }`}
                                >
                                  <strong
                                    className={isNightGarageModal ? 'text-white' : 'text-neutral-200'}
                                  >
                                    Livraison :
                                  </strong>{' '}
                                  <span>Main propre MEL : 0 €</span>
                                  {modalRelayPrice !== undefined && (
                                    <span>
                                      {' · '}Point Relais Mondial Relay
                                      {(computedShipping?.mondialRelayParcelCount ?? 0) > 1
                                        ? ` (${computedShipping?.mondialRelayParcelCount} colis)`
                                        : ''}{' '}
                                      :{' '}
                                      {modalRelayPrice === 0 || displayedPrice >= 150 ? (
                                        <strong className="text-emerald-400">OFFERT (≥ 150 €*)</strong>
                                      ) : (
                                        <strong
                                          className={`tabular-nums ${
                                            isNightGarageModal ? 'text-[#ff6ec7]' : 'text-amber-300'
                                          }`}
                                        >
                                          {formatEuro(modalRelayPrice)}{' '}
                                          <span className="text-emerald-400 font-normal">
                                            (offert dès 150 €*)
                                          </span>
                                        </strong>
                                      )}
                                    </span>
                                  )}
                                  {modalHomePrice !== undefined && (
                                    <span>
                                      {' · '}
                                      {(computedShipping?.mondialRelayParcelCount ?? 0) > 1
                                        ? `Domicile (${computedShipping?.mondialRelayParcelCount} colis)`
                                        : 'À domicile'}{' '}
                                      :{' '}
                                      <strong
                                        className={`tabular-nums ${
                                          isNightGarageModal ? 'text-[#ff6ec7]' : 'text-amber-300'
                                        }`}
                                      >
                                        {formatEuro(modalHomePrice)}
                                      </strong>
                                    </span>
                                  )}
                                  {modalShippingNote && (
                                    <span>
                                      {' · '}
                                      <strong
                                        className={
                                          isNightGarageModal ? 'text-[#22e4ff]' : 'text-amber-300'
                                        }
                                      >
                                        {modalShippingNote}
                                      </strong>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          )
                        );
                      })()}
                    </div>

                    {/* Purchase Controls */}
                    <div
                      className={`pt-4 border-t flex flex-wrap items-center gap-3 ${
                        isNightGarageModal ? 'border-[#ff2fb3]/40' : 'border-neutral-800'
                      }`}
                    >
                      <div
                        className={`flex items-center border rounded-xl ${
                          isNightGarageModal
                            ? 'bg-[#2d0b55]/60 border-[#ff2fb3]/40'
                            : 'bg-neutral-900 border-neutral-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                          aria-label="Diminuer la quantité"
                          className={`p-3 cursor-pointer ${
                            isNightGarageModal
                              ? 'text-pink-100 hover:text-white'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 font-mono text-sm font-bold text-white tabular-nums">
                          {modalQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setModalQty((q) => q + 1)}
                          aria-label="Augmenter la quantité"
                          className={`p-3 cursor-pointer ${
                            isNightGarageModal
                              ? 'text-pink-100 hover:text-white'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const variantWeight = activeVariant?.weightKg ?? activeProduct.weightKg;
                          const variantShipping =
                            variantWeight !== undefined && activeVariant
                              ? calculateShippingFromProductWeight({
                                  sku: activeVariant.sku,
                                  isPack: Boolean(activeProduct.isPack),
                                  weightKg: variantWeight,
                                })
                              : null;
                          const itemToCart: ToolProduct = activeVariant
                            ? {
                                ...activeProduct,
                                id: `${activeProduct.id}__${activeVariant.id}`,
                                sku: activeVariant.sku,
                                name: `${activeProduct.name.replace(' (Personnalisable)', '')} — ${
                                  activeVariant.topLabel
                                    ? `${activeVariant.versionLabel} · ${activeVariant.topLabel}`
                                    : activeVariant.versionLabel
                                }`,
                                price: activeVariant.price,
                                weightKg: variantWeight,
                                shippingRelayPrice: variantShipping
                                  ? variantShipping.relayPrice
                                  : activeProduct.shippingRelayPrice,
                                shippingHomePrice: variantShipping
                                  ? variantShipping.homePrice
                                  : activeProduct.shippingHomePrice,
                                shippingNote: variantShipping
                                  ? variantShipping.shippingNote
                                  : activeProduct.shippingNote,
                                warranty: activeVariant.warranty,
                                image: activeVariant.image,
                                images: activeVariant.images,
                              }
                            : activeProduct;
                          addToCart(itemToCart, modalQty);
                          closeProductModal();
                          setCartOpen(true);
                        }}
                        className={`flex-1 min-w-[200px] py-3 px-5 rounded-xl font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          isNightGarageModal
                            ? 'gta-neon-pulse-btn bg-gradient-to-r from-[#ff2fb3] via-[#c026d3] to-[#6d28d9] hover:brightness-110 text-white font-extrabold'
                            : 'bg-amber-400 hover:bg-amber-300 text-neutral-950'
                        }`}
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>Ajouter au panier ({formatEuro(displayedPrice * modalQty)})</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
        );
      })()}

      {/* ========================================================= */}
      {/* SLIDE-OVER CART & ORDER REQUEST DRAWER                    */}
      {/* ========================================================= */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-neutral-950 border-l border-neutral-800 h-full flex flex-col justify-between overflow-y-auto overflow-x-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-neutral-800 flex items-center justify-between sticky top-0 bg-neutral-950/95 backdrop-blur-md z-10">
              <div className="flex items-center gap-2.5">
                <ShoppingCart className="w-5 h-5 text-amber-400" />
                <h2 className="font-display font-bold text-base text-white">
                  Mon panier ({totalItemsInCart})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Fermer le panier"
                className="p-2 rounded-lg bg-neutral-900 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-5 flex-1 space-y-6">
              {paymentCanceledNotice && (
                <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/40 text-xs text-amber-200 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Paiement annulé, votre panier est conservé.</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setPaymentCanceledNotice(false)}
                    aria-label="Fermer"
                    className="text-amber-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {orderSubmitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-display font-extrabold text-xl text-white">
                    Demande de commande envoyée !
                  </h3>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Merci <strong className="text-white">{orderForm.fullName}</strong>. WAM Auto vous recontacte rapidement au <span className="font-mono text-amber-400">{orderForm.phone}</span> pour confirmer la disponibilité, le paiement sécurisé et la remise/livraison de vos outils.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderSubmitted(false);
                      setCartOpen(false);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer"
                  >
                    Retour au catalogue
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 text-neutral-700 mx-auto" />
                  <p className="text-sm font-semibold text-neutral-300">
                    Votre panier est vide
                  </p>
                  <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                    Parcourez le catalogue et ajoutez les outils souhaités pour commander ou réserver en main propre.
                  </p>
                </div>
              ) : (
                <>
                  {/* Cart Items */}
                  <div className="space-y-3">
                    {cart.map(({ product, quantity }) => (
                      <div
                        key={product.id}
                        className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <span className="text-[10px] font-bold uppercase text-amber-400 block">
                            {product.brand} · {product.sku}
                          </span>
                          <h4 className="text-xs font-semibold text-white leading-snug">
                            {product.name}
                          </h4>
                          <div className="flex items-center gap-2 pt-1.5">
                            <div className="inline-flex items-center bg-neutral-950 border border-neutral-800 rounded-lg">
                              <button
                                type="button"
                                onClick={() => updateCartQty(product.id, -1)}
                                className="p-1.5 text-neutral-400 hover:text-white cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 font-mono text-xs text-white tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(product.id, 1)}
                                className="p-1.5 text-neutral-400 hover:text-white cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              aria-label="Supprimer l'article"
                              className="p-1.5 text-neutral-500 hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-mono font-bold text-sm text-white tabular-nums block">
                            {formatEuro(product.price * quantity)}
                          </span>
                          {quantity > 1 && (
                            <span className="text-[10px] text-neutral-500 tabular-nums">
                              {formatEuro(product.price)} / u.
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Free Point Relais Progress Banner (150 €* threshold) & Cocolis Info */}
                  <div
                    className={`p-3.5 rounded-2xl border space-y-2 ${
                      qualifiesFreeRelay
                        ? 'bg-emerald-500/10 border-emerald-500/35'
                        : 'bg-neutral-900 border-amber-400/25'
                    }`}
                  >
                    <div className="flex items-start gap-2 text-xs">
                      <Truck
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          qualifiesFreeRelay ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      />
                      <div className="space-y-1">
                        {mondialRelayParcelCount > 0 &&
                          (qualifiesFreeRelay ? (
                            <p className="text-emerald-300 font-semibold leading-snug">
                              Livraison Point Relais Mondial Relay offerte débloquée (dès 150 €*
                              {mondialRelayParcelCount > 1
                                ? ` · ${mondialRelayParcelCount} colis`
                                : ''}
                              ) !
                            </p>
                          ) : (
                            <p className="text-neutral-200 leading-snug">
                              Plus que{' '}
                              <strong className="text-amber-300 tabular-nums">
                                {formatEuro(remainingForFreeRelay)}
                              </strong>{' '}
                              pour débloquer le <strong className="text-emerald-400">Point Relais OFFERT</strong> (dès 150 €*
                              {mondialRelayParcelCount > 1
                                ? ` · ${mondialRelayParcelCount} colis`
                                : ''}
                              ).
                            </p>
                          ))}

                        {hasCocolis && (
                          <p className="text-amber-200 leading-snug">
                            <strong className="text-amber-300">
                              {mondialRelayParcelCount > 0 ? '+ ' : ''}
                              Livraison Cocolis des articles lourds (
                              {cocolisWeightKg !== null
                                ? formatWeightKg(cocolisWeightKg)
                                : 'sur devis'}
                              ) : devis envoyé sous 24 h
                            </strong>
                            {mondialRelayParcelCount === 0 && (
                              <span className="text-neutral-300 block text-[11px] mt-0.5">
                                {COCOLIS_SHIPPING_NOTE}. Le retrait sur place (MEL) reste gratuit.
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                    {rawRelayShippingCost !== null && (
                      <div className="h-1.5 w-full rounded-full bg-neutral-950 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            qualifiesFreeRelay ? 'bg-emerald-400' : 'bg-amber-400'
                          }`}
                          style={{
                            width: `${Math.min(100, Math.round((cartSubtotal / FREE_RELAY_THRESHOLD) * 100))}%`,
                          }}
                        />
                      </div>
                    )}
                    {totalProductWeightKg !== null && totalPackedWeightKg !== null && totalProductWeightKg > 0 && (
                      <p className="text-[11px] text-neutral-400">
                        Poids panier : <strong className="text-neutral-200">{formatWeightKg(totalProductWeightKg)}</strong>{' '}
                        · ~<strong className="text-neutral-200">{formatWeightKg(totalPackedWeightKg)}</strong> emballé (+10 %
                        {mondialRelayParcelCount > 0
                          ? ` · Mondial Relay : ${mondialRelayParcelCount} colis (${formatWeightKg(mondialRelayWeightKg)}${cartTierLabel ? `, tranche ${cartTierLabel}` : ''})`
                          : ''}
                        {hasCocolis && cocolisWeightKg !== null
                          ? ` · Cocolis : ${formatWeightKg(cocolisWeightKg)}`
                          : ''}
                        )
                      </p>
                    )}
                  </div>

                  {/* Delivery Mode */}
                  <div className="space-y-2.5 pt-2 border-t border-neutral-800">
                    <span className="text-xs font-bold text-neutral-300 block">
                      Mode de livraison / réception
                    </span>
                    <div className="space-y-2">
                      {!hasCocolis && (
                        <>
                          <button
                            type="button"
                            onClick={() => setDeliveryMode('relay')}
                            className={`w-full p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                              deliveryMode === 'relay'
                                ? 'bg-amber-400/10 border-amber-400 text-white'
                                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                            }`}
                          >
                            <div>
                              <strong className="block text-white">
                                Point Relais · Mondial Relay
                                {mondialRelayParcelCount > 1 ? ` (${mondialRelayParcelCount} colis)` : ''}
                              </strong>
                              <span className="text-[11px] text-neutral-400">
                                Offert dès 150 €* d’achat (*colis ≤ 30 kg emballés)
                              </span>
                            </div>
                            <span
                              className={`font-mono font-bold tabular-nums shrink-0 ${
                                qualifiesFreeRelay ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {relayShippingCost !== null
                                ? relayShippingCost === 0
                                  ? 'OFFERT'
                                  : formatEuro(relayShippingCost)
                                : 'Sur devis'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeliveryMode('home')}
                            className={`w-full p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                              deliveryMode === 'home'
                                ? 'bg-amber-400/10 border-amber-400 text-white'
                                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                            }`}
                          >
                            <div>
                              <strong className="block text-white">
                                Livraison à domicile · Mondial Relay
                                {mondialRelayParcelCount > 1 ? ` (${mondialRelayParcelCount} colis)` : ''}
                              </strong>
                              <span className="text-[11px] text-neutral-400">
                                Colis livré directement chez vous
                              </span>
                            </div>
                            <span className="font-mono font-bold text-amber-400 tabular-nums shrink-0">
                              {homeShippingCost !== null ? formatEuro(homeShippingCost) : 'Sur devis'}
                            </span>
                          </button>
                        </>
                      )}

                      {hasCocolis && mondialRelayParcelCount > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setDeliveryMode('relay_cocolis')}
                            className={`w-full p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                              deliveryMode === 'relay_cocolis'
                                ? 'bg-amber-400/10 border-amber-400 text-white'
                                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                            }`}
                          >
                            <div>
                              <strong className="block text-white">
                                Point Relais Mondial Relay ({mondialRelayParcelCount} colis) + Cocolis
                              </strong>
                              <span className="text-[11px] text-neutral-400">
                                Colis ≤ 30 kg en Point Relais · Articles lourds (
                                {cocolisWeightKg !== null ? formatWeightKg(cocolisWeightKg) : 'devis'}) via Cocolis sous 24 h
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <span
                                className={`font-mono font-bold tabular-nums block ${
                                  qualifiesFreeRelay ? 'text-emerald-400' : 'text-amber-400'
                                }`}
                              >
                                {relayShippingCost !== null
                                  ? relayShippingCost === 0
                                    ? 'OFFERT'
                                    : formatEuro(relayShippingCost)
                                  : '0 €'}
                              </span>
                              <span className="text-[10px] text-amber-300">+ devis 24 h</span>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeliveryMode('home_cocolis')}
                            className={`w-full p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                              deliveryMode === 'home_cocolis'
                                ? 'bg-amber-400/10 border-amber-400 text-white'
                                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                            }`}
                          >
                            <div>
                              <strong className="block text-white">
                                Domicile Mondial Relay ({mondialRelayParcelCount} colis) + Cocolis
                              </strong>
                              <span className="text-[11px] text-neutral-400">
                                Colis ≤ 30 kg à domicile · Articles lourds (
                                {cocolisWeightKg !== null ? formatWeightKg(cocolisWeightKg) : 'devis'}) via Cocolis sous 24 h
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-mono font-bold text-amber-400 tabular-nums block">
                                {homeShippingCost !== null ? formatEuro(homeShippingCost) : 'Sur devis'}
                              </span>
                              <span className="text-[10px] text-amber-300">+ devis 24 h</span>
                            </div>
                          </button>
                        </>
                      )}

                      {hasCocolis && mondialRelayParcelCount === 0 && (
                        <button
                          type="button"
                          onClick={() => setDeliveryMode('home_cocolis')}
                          className={`w-full p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                            deliveryMode === 'home_cocolis'
                              ? 'bg-amber-400/10 border-amber-400 text-white'
                              : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                          }`}
                        >
                          <div>
                            <strong className="block text-white">
                              Livraison via Cocolis · Articles lourds (
                              {cocolisWeightKg !== null ? formatWeightKg(cocolisWeightKg) : 'sur devis'})
                            </strong>
                            <span className="text-[11px] text-neutral-400">
                              Articles payés en ligne · devis transport envoyé sous 24 h
                            </span>
                          </div>
                          <span className="font-mono font-bold text-amber-400 shrink-0">
                            Devis 24 h
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeliveryMode('pickup')}
                        className={`w-full p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                          isPickupImpossible
                            ? deliveryMode === 'pickup'
                              ? 'bg-red-500/15 border-red-500 text-white'
                              : 'bg-red-500/5 border-red-500/40 text-neutral-300'
                            : deliveryMode === 'pickup'
                              ? 'bg-amber-400/10 border-amber-400 text-white'
                              : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                        }`}
                      >
                        <div>
                          <strong className="block text-white">Main propre (Métropole Lilloise) / Retrait sur place</strong>
                          <span
                            className={`text-[11px] ${
                              isPickupImpossible ? 'text-red-400 font-semibold' : 'text-emerald-400'
                            }`}
                          >
                            {isPickupImpossible
                              ? 'Impossible : ville ou code postal hors MEL'
                              : 'Remise directe sans frais de port'}
                          </span>
                        </div>
                        <span
                          className={`font-mono font-bold tabular-nums shrink-0 ${
                            isPickupImpossible ? 'text-red-400 uppercase text-[11px]' : 'text-emerald-400'
                          }`}
                        >
                          {isPickupImpossible ? 'Impossible' : '0 €'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Boxtal Parcel Point Map Picker when relay delivery is selected */}
                  {isRelaySelectionRequired && (
                    <BoxtalRelayPicker
                      customerCity={orderForm.city}
                      selectedRelayPoint={selectedRelayPoint}
                      onSelectRelayPoint={(point) => {
                        setSelectedRelayPoint(point);
                        if (point && orderError) setOrderError('');
                      }}
                      onAutoFillCustomerCity={(cityLabel) => {
                        setOrderForm((prev) =>
                          prev.city.trim() ? prev : { ...prev, city: cityLabel }
                        );
                      }}
                    />
                  )}

                  {/* Subtotal + Discount + Shipping + Total */}
                  <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-2">
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                      <span>Sous-total articles</span>
                      <span className="font-mono text-neutral-200 tabular-nums">
                        {formatEuro(cartSubtotal)}
                      </span>
                    </div>
                    {christmasDiscount > 0 && (
                      <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold">
                        <span>Offre Noël (-5 % dès 300 €)</span>
                        <span className="font-mono tabular-nums">
                          -{formatEuro(christmasDiscount)}
                        </span>
                      </div>
                    )}
                    {gtaUnlocked && (
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#ff9ce0] bg-[#1a0633]/85 border border-[#ff2fb3]/45 rounded-xl px-3 py-2">
                        <span>🎮 GTA 6 offert (PS5 ou Xbox)</span>
                        <span className="font-mono text-[#22e4ff] tabular-nums shrink-0">
                          0,00 €
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
                      <span>
                        {deliveryMode === 'pickup'
                          ? 'Livraison (Main propre MEL)'
                          : deliveryMode === 'relay_cocolis'
                            ? `Livraison (Mondial Relay · ${mondialRelayParcelCount} colis + Cocolis)`
                            : deliveryMode === 'home_cocolis'
                              ? mondialRelayParcelCount > 0
                                ? `Livraison (Domicile MR · ${mondialRelayParcelCount} colis + Cocolis)`
                                : 'Livraison via Cocolis'
                              : deliveryMode === 'relay'
                                ? `Livraison (Mondial Relay${mondialRelayParcelCount > 1 ? ` · ${mondialRelayParcelCount} colis` : ''})`
                                : `Livraison (Domicile MR${mondialRelayParcelCount > 1 ? ` · ${mondialRelayParcelCount} colis` : ''})`}
                      </span>
                      <span
                        className={`font-mono tabular-nums text-right ${
                          selectedShippingCost === 0 && !isCocolisConfirmationRequired
                            ? 'text-emerald-400 font-bold'
                            : 'text-neutral-200'
                        }`}
                      >
                        {isCocolisConfirmationRequired && mondialRelayParcelCount === 0
                          ? 'Devis Cocolis 24 h'
                          : selectedShippingCost !== null
                            ? selectedShippingCost === 0
                              ? `${deliveryMode === 'relay' || deliveryMode === 'relay_cocolis' ? 'OFFERT (≥ 150 €*)' : '0 €'}${isCocolisConfirmationRequired ? ' + devis Cocolis' : ''}`
                              : `${formatEuro(selectedShippingCost)}${isCocolisConfirmationRequired ? ' + devis Cocolis' : ''}`
                            : 'Sur devis'}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-neutral-800 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">Total à payer maintenant</span>
                      <div className="text-right">
                        <span className="font-display font-black text-2xl text-amber-400 tabular-nums block">
                          {selectedShippingCost !== null
                            ? formatEuro(cartTotal)
                            : `${formatEuro(cartSubtotal - christmasDiscount)} + port`}
                        </span>
                        {isCocolisConfirmationRequired && (
                          <span className="text-[10px] text-amber-300 block">
                            + Livraison Cocolis sur devis sous 24 h
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Checkout Form */}
                  <form onSubmit={handleOrderSubmit} className="space-y-3 pt-2 border-t border-neutral-800">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                      Valider votre demande de commande
                    </h3>

                    {gtaUnlocked && (
                      <fieldset className="p-3.5 rounded-2xl bg-gradient-to-br from-[#1a0633] via-[#2d0b55]/75 to-[#120424] border border-[#ff2fb3]/60 space-y-2.5">
                        <legend className="text-xs font-bold text-white px-1">
                          🎮 Console : PS5 / Xbox Series <span className="text-[#ff6ec7]">*</span>
                        </legend>
                        <p className="text-[11px] text-purple-200/85 leading-snug">
                          Choix obligatoire pour recevoir votre jeu offert (non cumulable avec la remise -5 %) :
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {GTA_CONSOLES.map((consoleOpt) => {
                            const selected = gtaConsole === consoleOpt;
                            return (
                              <label
                                key={consoleOpt}
                                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#ff2fb3]/25 border-[#22e4ff] text-white shadow-[0_0_12px_rgba(34,228,255,0.28)]'
                                    : 'bg-black/40 border-purple-400/30 text-purple-100 hover:border-[#ff2fb3]/70'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="gta-console"
                                  value={consoleOpt}
                                  checked={selected}
                                  onChange={() => {
                                    setGtaConsole(consoleOpt);
                                    if (orderError) setOrderError('');
                                  }}
                                  className="accent-[#ff2fb3] cursor-pointer"
                                />
                                <span>{consoleOpt}</span>
                              </label>
                            );
                          })}
                        </div>
                        <p className="text-[10px] text-purple-200/75 leading-relaxed">
                          {GTA_PROMO_LEGAL_NOTICE}
                        </p>
                      </fieldset>
                    )}

                    {orderError && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{orderError}</span>
                      </div>
                    )}

                    <input
                      type="text"
                      required
                      placeholder="Nom & Prénom *"
                      value={orderForm.fullName}
                      onChange={(e) => setOrderForm({ ...orderForm, fullName: e.target.value })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="tel"
                        required
                        placeholder="Téléphone *"
                        value={orderForm.phone}
                        onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email *"
                        value={orderForm.email}
                        onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <input
                        type="text"
                        required
                        placeholder={
                          deliveryMode === 'relay' ||
                          (deliveryMode === 'relay_cocolis' && mondialRelayParcelCount > 0)
                            ? 'Ville / Code postal ou Point Relais Mondial Relay *'
                            : deliveryMode === 'home' || deliveryMode === 'home_cocolis'
                              ? 'Adresse complète / Code postal / Ville *'
                              : 'Ville / Code postal (Métropole Lilloise uniquement) *'
                        }
                        value={orderForm.city}
                        onChange={(e) => {
                          setOrderForm({ ...orderForm, city: e.target.value });
                          if (orderError) setOrderError('');
                        }}
                        className={`w-full bg-neutral-900 border rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors ${
                          deliveryMode === 'pickup' && isPickupImpossible
                            ? 'border-red-500 focus:border-red-400'
                            : deliveryMode === 'pickup' && melCheck.status === 'in_mel'
                              ? 'border-emerald-500/70 focus:border-emerald-400'
                              : 'border-neutral-800 focus:border-amber-400'
                        }`}
                      />

                      {deliveryMode === 'pickup' && isPickupImpossible && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-xs text-red-200 space-y-2">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                            <div className="space-y-0.5">
                              <strong className="block text-red-300">
                                Impossible — Hors Métropole Lilloise (MEL)
                              </strong>
                              <p className="text-[11px] text-red-200/90 leading-relaxed">
                                {melCheck.message} La remise en main propre (0 €) est uniquement possible dans la MEL.
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {hasCocolis ? (
                              mondialRelayParcelCount > 0 ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setDeliveryMode('relay_cocolis')}
                                    className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-[11px] cursor-pointer transition-colors"
                                  >
                                    Point Relais ({mondialRelayParcelCount} colis) + Cocolis
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeliveryMode('home_cocolis')}
                                    className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-[11px] cursor-pointer transition-colors"
                                  >
                                    Domicile MR ({homeShippingCost !== null ? formatEuro(homeShippingCost) : 'Devis'}) + Cocolis
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDeliveryMode('home_cocolis')}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-[11px] cursor-pointer transition-colors"
                                >
                                  Livraison via Cocolis (Devis sous 24 h)
                                </button>
                              )
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setDeliveryMode('relay')}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-[11px] cursor-pointer transition-colors"
                                >
                                  Mondial Relay (
                                  {relayShippingCost !== null
                                    ? relayShippingCost === 0
                                      ? 'OFFERT'
                                      : formatEuro(relayShippingCost)
                                    : 'Sur devis'}
                                  )
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeliveryMode('home')}
                                  className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-[11px] cursor-pointer transition-colors"
                                >
                                  À domicile ({homeShippingCost !== null ? formatEuro(homeShippingCost) : 'Sur devis'})
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {deliveryMode === 'pickup' && melCheck.status === 'in_mel' && (
                        <p className="text-[11px] text-emerald-400 flex items-center gap-1.5 px-1">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Commune / CP dans la MEL · Remise en main propre disponible (0 €).</span>
                        </p>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Précision ou question (optionnel)"
                      value={orderForm.notes}
                      onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 resize-none"
                    />

                    {isRelayMissing && (
                      <div className="p-2.5 rounded-xl bg-amber-400/10 border border-amber-400/35 text-[11px] text-amber-200 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>
                          Veuillez sélectionner votre Point Relais Mondial Relay ci-dessus pour valider la commande.
                        </span>
                      </div>
                    )}

                    {isCocolisConfirmationRequired && (
                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-400/10 border border-amber-400/40 text-xs text-amber-100 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cocolisAccepted}
                          onChange={(e) => {
                            setCocolisAccepted(e.target.checked);
                            if (orderError) setOrderError('');
                          }}
                          className="mt-0.5 accent-amber-400 cursor-pointer shrink-0"
                        />
                        <span className="leading-snug font-medium">
                          J&apos;accepte que la livraison des articles lourds soit facturée séparément sur devis (Cocolis)
                        </span>
                      </label>
                    )}

                    {canPayWithStripe ? (
                      <div className="space-y-2.5 pt-1">
                        <button
                          type="button"
                          onClick={handleStripeCheckout}
                          disabled={
                            isOrdering ||
                            isRedirectingToStripe ||
                            isRelayMissing ||
                            isCocolisMissing ||
                            (deliveryMode === 'pickup' && isPickupImpossible)
                          }
                          className="w-full py-4 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-neutral-950 font-extrabold text-sm tracking-wide transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {isRedirectingToStripe ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Redirection vers Stripe…</span>
                            </>
                          ) : deliveryMode === 'pickup' && isPickupImpossible ? (
                            <span>Main propre impossible (hors MEL)</span>
                          ) : isRelayMissing ? (
                            <span>Choisir un Point Relais ci-dessus</span>
                          ) : isCocolisMissing ? (
                            <span>Accepter le devis Cocolis ci-dessus</span>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4 shrink-0" />
                              <span>💳 Payer en ligne par carte — {formatEuro(cartTotal)}</span>
                            </>
                          )}
                        </button>

                        <p className="text-[11px] text-neutral-400 flex items-center justify-center gap-1.5 text-center">
                          <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span>Paiement sécurisé par Stripe · CB, Visa, Mastercard</span>
                        </p>

                        <button
                          type="submit"
                          disabled={
                            isOrdering ||
                            isRedirectingToStripe ||
                            isRelayMissing ||
                            isCocolisMissing ||
                            (deliveryMode === 'pickup' && isPickupImpossible)
                          }
                          className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed text-neutral-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5 text-neutral-400" />
                          <span>
                            {isOrdering
                              ? 'Envoi en cours...'
                              : 'Ou envoyer une demande de commande sans payer'}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="submit"
                        disabled={
                          isOrdering ||
                          isRelayMissing ||
                          isCocolisMissing ||
                          (deliveryMode === 'pickup' && isPickupImpossible)
                        }
                        className="w-full py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-neutral-950 font-bold text-xs tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>
                          {deliveryMode === 'pickup' && isPickupImpossible
                            ? 'Main propre impossible (hors MEL)'
                            : isRelayMissing
                              ? 'Choisir un Point Relais ci-dessus'
                              : isCocolisMissing
                                ? 'Accepter le devis Cocolis ci-dessus'
                                : isOrdering
                                  ? 'Envoi en cours...'
                                  : 'Envoyer ma commande'}
                        </span>
                      </button>
                    )}

                    <p className="text-[11px] text-neutral-400 text-center leading-relaxed pt-1">
                      En envoyant votre commande, vous acceptez nos{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          onNavigate('cgv');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-amber-400 hover:text-amber-300 underline font-semibold cursor-pointer"
                      >
                        Conditions Générales de Vente (CGV)
                      </button>
                      .
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
