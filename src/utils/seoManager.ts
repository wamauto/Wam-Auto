import { CityPageId, PageView, ToolProduct } from '../types';
import { CITY_PAGES, CITY_PAGES_BY_ID } from '../data/cityPagesData';

export const SITE_ORIGIN = 'https://wamauto.com';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/wam-auto-logo.jpg`;

export const MECHANIC_FAQ_ITEMS = [
  {
    q: 'Comment se déroule une intervention de mécanique à domicile ?',
    a: 'Le technicien WAM Auto se déplace chez vous ou sur votre lieu de travail avec tout l’outillage professionnel nécessaire. Il effectue la prestation (vidange, freinage, batterie, alternateur, démarreur, courroie, embrayage...) directement sur votre emplacement de stationnement, puis contrôle le bon fonctionnement avec vous.'
  },
  {
    q: 'Faut-il fournir les pièces détachées ou WAM Auto peut-il les commander ?',
    a: 'Les tarifs affichés couvrent la main d’œuvre. Vous pouvez fournir vos propres pièces compatibles ou confier la commande à WAM Auto : notre technicien vous rappelle sous 24h avec le tarif exact des pièces, que vous validez via un lien de paiement sécurisé. Toute erreur de référence de notre part est intégralement remboursée.'
  },
  {
    q: 'Le déplacement est-il vraiment offert à Lille, Roubaix, Tourcoing et Croix ?',
    a: 'Oui, le déplacement est 100 % offert sur toute la Métropole Européenne de Lille (Lille, Roubaix, Tourcoing, Croix, Villeneuve-d’Ascq, Wattrelos, Marcq-en-Barœul, Wasquehal, etc.). Au-delà de la MEL, un forfait de 0,70 €/km s’applique dans tout le Nord et les Hauts-de-France.'
  },
  {
    q: 'Quelles prestations de mécanique et d’entretien réalisez-vous sur place ?',
    a: 'Nous réalisons la vidange moteur et le remplacement de tous les filtres, les plaquettes et disques de frein, la purge du liquide de frein, le changement de batterie 12V, alternateur, démarreur, bougies, courroie d’accessoires, kit de distribution, embrayage ainsi que le diagnostic électronique multimarque.'
  },
  {
    q: 'Quels sont vos horaires d’intervention à domicile ?',
    a: 'WAM Auto intervient 7 jours sur 7 sur rendez-vous : le matin (8h-12h), l’après-midi (14h-18h) et en soirée (19h30-23h30), avec des créneaux uniquement le matin (8h-12h) le vendredi.'
  }
];

const STATIC_PAGE_PATHS: Record<Exclude<PageView, '404'>, string> = {
  home: '/',
  entretien: '/mecanique-a-domicile',
  services: '/diagnostic-auto-domicile',
  outillage: '/outillage',
  pieces: '/pieces-auto',
  about: '/a-propos',
  contact: '/contact',
  cgu: '/mentions-legales',
  cgv: '/cgv',
  rgpd: '/confidentialite',
  'commande-confirmee': '/commande-confirmee',
  'city-roubaix': '/mecanicien-domicile-roubaix',
  'city-tourcoing': '/mecanicien-domicile-tourcoing',
  'city-lille': '/mecanicien-domicile-lille',
  'city-croix': '/mecanicien-domicile-croix',
  'city-villeneuve-dascq': '/mecanicien-domicile-villeneuve-dascq',
  'city-wattrelos': '/mecanicien-domicile-wattrelos',
};

export function pageToPath(page: PageView, productSlug?: string | null): string {
  if (page === '404') return '/404';
  if (page === 'outillage' && productSlug) {
    return `/outillage/${encodeURIComponent(productSlug)}`;
  }
  return STATIC_PAGE_PATHS[page] || '/';
}

const PATH_TO_PAGE: Record<string, PageView> = {
  '/': 'home',
  '/index.html': 'home',
  '/mecanique-a-domicile': 'entretien',
  '/entretien': 'entretien',
  '/diagnostic-auto-domicile': 'services',
  '/services': 'services',
  '/outillage': 'outillage',
  '/pieces-auto': 'pieces',
  '/pieces': 'pieces',
  '/a-propos': 'about',
  '/contact': 'contact',
  '/mentions-legales': 'cgu',
  '/cgv': 'cgv',
  '/confidentialite': 'rgpd',
  '/commande-confirmee': 'commande-confirmee',
  '/mecanicien-domicile-roubaix': 'city-roubaix',
  '/mecanicien-domicile-tourcoing': 'city-tourcoing',
  '/mecanicien-domicile-lille': 'city-lille',
  '/mecanicien-domicile-croix': 'city-croix',
  '/mecanicien-domicile-villeneuve-dascq': 'city-villeneuve-dascq',
  '/mecanicien-domicile-wattrelos': 'city-wattrelos',
};

export function parseRoute(
  pathname: string,
  products: ToolProduct[]
): { page: PageView; productSlug: string | null } {
  const cleaned =
    pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname || '/';

  if (PATH_TO_PAGE[cleaned]) {
    return { page: PATH_TO_PAGE[cleaned], productSlug: null };
  }

  if (cleaned.startsWith('/outillage/')) {
    const rawSlug = cleaned.slice('/outillage/'.length);
    const decodedSlug = decodeURIComponent(rawSlug);
    const matched = products.find((p) => p.id === decodedSlug);
    if (matched) {
      return { page: 'outillage', productSlug: matched.id };
    }
    return { page: '404', productSlug: null };
  }

  return { page: '404', productSlug: null };
}

export function isCityPage(page: PageView): page is CityPageId {
  return page.startsWith('city-');
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function setDynamicJsonLd(payload: Record<string, unknown> | null) {
  const existing = document.getElementById('wam-dynamic-jsonld');
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'wam-dynamic-jsonld';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

function resolveProductOgImage(product: ToolProduct): string {
  const raw = product.image;
  if (!raw || raw.startsWith('data:')) return DEFAULT_OG_IMAGE;
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  return `${SITE_ORIGIN}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

export function updateSeoHead(page: PageView, product?: ToolProduct | null) {
  let title =
    "WAM Auto – Mécanique, diagnostic auto à domicile & vente d'outillage | Lille, Roubaix, Nord";
  let description =
    "WAM Auto : mécanicien à domicile, diagnostic électronique auto OBD2 et vente d'outillage professionnel dans le Nord (Lille, Roubaix, Tourcoing, Croix, MEL). Déplacement offert sur la MEL.";
  let canonicalPath = pageToPath(page, product?.id || null);
  let ogType = 'website';
  let ogImage = DEFAULT_OG_IMAGE;
  let robots = 'index, follow';
  let jsonLd: Record<string, unknown> | null = null;

  if (page === 'outillage' && product) {
    title = `${product.name} – ${product.brand} Réf. ${product.sku} | WAM Auto`;
    description = product.shortDesc
      ? `${product.shortDesc} (${product.brand} Réf. ${product.sku} – ${product.price.toLocaleString('fr-FR', { minimumFractionDigits: Number.isInteger(product.price) ? 0 : 2, maximumFractionDigits: 2 })} € TTC). Retrait MEL ou livraison France.`
      : `${product.name} ${product.brand} Réf. ${product.sku} disponible chez WAM Auto Nord.`;
    ogType = 'product';
    ogImage = resolveProductOgImage(product);
    const productUrl = `${SITE_ORIGIN}${canonicalPath}`;

    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      mpn: product.sku,
      brand: {
        '@type': 'Brand',
        name: product.brand,
      },
      image: [ogImage],
      description: product.shortDesc || `${product.name} ${product.brand} Réf. ${product.sku}`,
      category: product.domain,
      offers: {
        '@type': 'Offer',
        price: product.price,
        priceCurrency: 'EUR',
        availability: product.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/PreOrder',
        url: productUrl,
        seller: {
          '@type': 'Organization',
          name: 'WAM Auto',
        },
      },
    };
  } else if (page === 'outillage') {
    title =
      "Vente d'outillage pro – Servantes, clés à chocs, chargeurs, compresseurs | WAM Auto Nord";
    description =
      "Boutique d'outillage professionnel WAM Auto dans le Nord : servantes d'atelier, clés à chocs, boosters, chargeurs, compresseurs, éclairage et coffrets Drakkar, Clas, Sodise, Schumacher.";
  } else if (page === 'pieces') {
    title = 'Pièces auto & moto par plaque, neuf et occasion – Devis gratuit | WAM Auto Nord';
    description =
      'Pièces auto et moto neuves ou d’occasion, carrosserie, moteurs, boîtes de vitesses, réparation ABS et mécatronique, clonage de calculateurs. Devis gratuit avec votre plaque, au détail ou en gros.';
  } else if (page === 'entretien') {
    title =
      'Mécanicien à domicile Lille, Roubaix, Tourcoing – Entretien & réparation | WAM Auto';
    description =
      'Mécanicien à domicile dans la métropole lilloise et le Nord : vidange dès 30€, freins, distribution, embrayage, batterie, alternateur, démarreur. Déplacement offert sur la MEL 7j/7.';
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          name: 'Mécanique et entretien automobile à domicile',
          serviceType: 'Mécanicien à domicile',
          provider: {
            '@type': 'AutoRepair',
            name: 'WAM Auto',
            url: SITE_ORIGIN,
            telephone: '+33782993591',
          },
          areaServed: [
            'Lille',
            'Roubaix',
            'Tourcoing',
            'Croix',
            "Villeneuve-d'Ascq",
            'Wattrelos',
            'Métropole Européenne de Lille',
            'Nord',
          ],
          description:
            'Vidange, filtres, disques et plaquettes de frein, distribution, embrayage, batterie, alternateur, démarreur et révision complète à domicile.',
        },
        {
          '@type': 'FAQPage',
          mainEntity: MECHANIC_FAQ_ITEMS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    };
  } else if (page === 'services') {
    title =
      'Diagnostic auto à domicile Lille & Nord – Valise OBD2, voyants & pré-achat | WAM Auto';
    description =
      'Diagnostic électronique automobile à domicile (35€ Express, 50€ Complet, 80€ Pré-achat) dans le Nord et la MEL. Thermiques, hybrides & électriques. Pas de connexion = pas facturé.';
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Diagnostic électronique automobile à domicile',
      serviceType: 'Diagnostic automobile OBD2 multimarque',
      provider: {
        '@type': 'AutoRepair',
        name: 'WAM Auto',
        url: SITE_ORIGIN,
        telephone: '+33782993591',
      },
      areaServed: ['Lille', 'Roubaix', 'Tourcoing', 'Croix', "Villeneuve-d'Ascq", 'Wattrelos', 'Nord'],
    };
  } else if (isCityPage(page)) {
    const city = CITY_PAGES_BY_ID[page];
    title = city.metaTitle;
    description = city.metaDescription;
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          name: `Mécanicien à domicile à ${city.cityName}`,
          serviceType: 'Mécanique et diagnostic automobile à domicile',
          provider: {
            '@type': 'AutoRepair',
            name: 'WAM Auto',
            url: SITE_ORIGIN,
            telephone: '+33782993591',
          },
          areaServed: {
            '@type': 'City',
            name: city.cityName,
          },
          description: city.metaDescription,
        },
        {
          '@type': 'FAQPage',
          mainEntity: MECHANIC_FAQ_ITEMS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    };
  } else if (page === 'about') {
    title = 'À propos de WAM Auto – Mécanicien & diagnostic mobile dans le Nord (59)';
    description =
      'Découvrez WAM Auto, entreprise de mécanique à domicile, diagnostic électronique multimarque et vente d’outillage basée à Croix (59170) intervenant sur toute la MEL.';
  } else if (page === 'contact') {
    title = 'Prendre rendez-vous mécanicien ou diagnostic à domicile | WAM Auto Nord';
    description =
      'Réservez votre mécanicien à domicile ou diagnostic auto dans la Métropole Européenne de Lille et les Hauts-de-France. Intervention 7j/7, déplacement offert sur la MEL.';
  } else if (page === 'cgu') {
    title = 'Mentions Légales & CGU | WAM Auto';
    description = 'Mentions légales, informations éditeur et conditions générales d’utilisation du site WAM Auto.';
  } else if (page === 'cgv') {
    title = 'Conditions Générales de Vente (CGV) | WAM Auto';
    description = 'Conditions Générales de Vente de prestations mécaniques, diagnostics à domicile et outillage WAM Auto.';
  } else if (page === 'rgpd') {
    title = 'Politique de Confidentialité (RGPD) | WAM Auto';
    description = 'Politique de protection des données personnelles et gestion des cookies de WAM Auto.';
  } else if (page === 'commande-confirmee') {
    title = 'Confirmation de commande | WAM Auto';
    description = 'Confirmation de paiement et suivi de votre commande d’outillage WAM Auto.';
    robots = 'noindex, nofollow';
  } else if (page === '404') {
    title = 'Page introuvable (404) | WAM Auto';
    description = 'La page demandée est introuvable. Retrouvez nos services de mécanique à domicile, diagnostic et outillage.';
    robots = 'noindex, follow';
    canonicalPath = '/';
  }

  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath === '/' ? '/' : canonicalPath}`;

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robots);
  upsertCanonical(canonicalUrl);

  upsertMeta('property', 'og:type', ogType);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', ogImage);

  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', ogImage);

  setDynamicJsonLd(jsonLd);
}

export const ALL_STATIC_SITEMAP_PATHS: string[] = [
  '/',
  '/mecanique-a-domicile',
  '/diagnostic-auto-domicile',
  '/outillage',
  '/pieces-auto',
  '/a-propos',
  '/contact',
  '/mentions-legales',
  '/cgv',
  '/confidentialite',
  ...CITY_PAGES.map((c) => c.slug),
];
