import express from 'express';
import fs from 'fs';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';
import {
  calculateCartShipping,
  CHRISTMAS_DISCOUNT_THRESHOLD_EUR,
  FREE_RELAY_THRESHOLD_EUR,
} from './server/shipping.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);

// Redirect www.* to https://wamauto.com with 301 (before static/routes, keeping /api/health intact)
app.use((req, res, next) => {
  if (req.path === '/api/health') return next();
  const host = String(req.headers.host || '').toLowerCase();
  if (host.startsWith('www.')) {
    return res.redirect(301, `https://wamauto.com${req.originalUrl}`);
  }
  return next();
});

app.use(express.json({ limit: '64kb' }));

const GTA_PROMO_PACK_IDS = new Set([
  'pack-night-garage-essentiel-wam',
  'pack-night-garage-wam',
  'pack-night-garage-ultime-wam',
]);
const isGtaPromoPackId = (id) => {
  for (const packId of GTA_PROMO_PACK_IDS) {
    if (id === packId || id.startsWith(`${packId}__`)) return true;
  }
  return false;
};
const ALLOWED_GTA_CONSOLES = new Set(['PS5', 'Xbox Series']);
const SITE_ORIGIN = 'https://wamauto.com';

// Initialize Stripe strictly from server-side environment variable
const stripeSecretKey =
  typeof process.env.STRIPE_SECRET_KEY === 'string'
    ? process.env.STRIPE_SECRET_KEY.trim()
    : '';
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

// Load server-trusted catalog prices generated at build time
const catalogPath = path.join(__dirname, 'dist', 'catalog-prices.json');
const catalogById = new Map();

function loadCatalogPrices() {
  catalogById.clear();
  try {
    if (!fs.existsSync(catalogPath)) {
      console.warn('catalog-prices.json not found at startup; run npm run build first.');
      return;
    }
    const raw = fs.readFileSync(catalogPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const entry of parsed) {
        if (entry && typeof entry.id === 'string' && typeof entry.price === 'number') {
          catalogById.set(entry.id, entry);
        }
      }
    }
    console.log(`Loaded ${catalogById.size} catalog price entries.`);
  } catch (err) {
    console.error('Failed to load catalog-prices.json:', err?.message || err);
  }
}

loadCatalogPrices();

// In-memory rate limiter: max 10 checkout session creations per IP per 10 minutes
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const checkoutRateLimits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  // Periodic pruning when map grows
  if (checkoutRateLimits.size > 1000) {
    for (const [key, timestamps] of checkoutRateLimits.entries()) {
      const fresh = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        checkoutRateLimits.delete(key);
      } else {
        checkoutRateLimits.set(key, fresh);
      }
    }
  }

  const existing = checkoutRateLimits.get(ip) || [];
  const recent = existing.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    checkoutRateLimits.set(ip, recent);
    return true;
  }
  recent.push(now);
  checkoutRateLimits.set(ip, recent);
  return false;
}

// Serve static assets from dist
app.use(express.static(path.join(__dirname, 'dist')));

// Health check endpoint for Hostinger deployment checker
app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', app: 'WAM Auto' });
});

// Public payment capability check (boolean only)
app.get('/api/payment-status', (_req, res) => {
  res.status(200).json({ stripeEnabled: Boolean(stripe) });
});

// Create Stripe Checkout Session using trusted server catalog prices
app.post('/api/create-checkout-session', async (req, res) => {
  if (!stripe) {
    return res.status(503).json({
      error: 'Le paiement en ligne par carte est actuellement indisponible.',
    });
  }

  if (catalogById.size === 0) {
    loadCatalogPrices();
    if (catalogById.size === 0) {
      return res.status(503).json({
        error: 'Catalogue tarifaire indisponible côté serveur.',
      });
    }
  }

  const clientIp = String(req.ip || req.socket?.remoteAddress || 'unknown');
  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      error: 'Trop de tentatives de paiement. Merci de patienter quelques minutes avant de réessayer.',
    });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { items, deliveryMode, customer, gtaConsole, notes } = body;

  // Validate deliveryMode: only 'pickup' or 'relay' allowed for online payment
  if (deliveryMode !== 'pickup' && deliveryMode !== 'relay') {
    return res.status(400).json({
      error:
        'Le paiement en ligne par carte est disponible uniquement pour la remise en main propre (MEL) ou le Point Relais.',
    });
  }

  // Validate items array
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    return res.status(400).json({
      error: 'Le panier est invalide (1 à 30 lignes maximum).',
    });
  }

  const resolvedCart = [];
  const totalQtyByProduct = new Map();

  for (const rawItem of items) {
    if (!rawItem || typeof rawItem.id !== 'string') {
      return res.status(400).json({ error: 'Article invalide dans le panier.' });
    }
    const qty = rawItem.quantity;
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      return res.status(400).json({
        error: 'Quantité invalide (nombre entier entre 1 et 20 requis).',
      });
    }
    const product = catalogById.get(rawItem.id);
    if (!product || typeof product.price !== 'number' || product.price <= 0) {
      return res.status(400).json({
        error: 'Un article du panier est introuvable dans le catalogue.',
      });
    }
    const nextQty = (totalQtyByProduct.get(product.id) || 0) + qty;
    if (nextQty > 20) {
      return res.status(400).json({
        error: 'Quantité maximale par référence dépassée (20 maximum).',
      });
    }
    totalQtyByProduct.set(product.id, nextQty);
    resolvedCart.push({ product, quantity: qty });
  }

  // Validate customer details
  if (!customer || typeof customer !== 'object') {
    return res.status(400).json({ error: 'Informations client manquantes.' });
  }

  const fullName = typeof customer.fullName === 'string' ? customer.fullName.trim() : '';
  const email = typeof customer.email === 'string' ? customer.email.trim() : '';
  const phone = typeof customer.phone === 'string' ? customer.phone.trim() : '';
  const city = typeof customer.city === 'string' ? customer.city.trim() : '';

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Veuillez renseigner votre nom complet.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Veuillez saisir une adresse email valide.' });
  }
  if (phone.replace(/[\s.-]/g, '').length < 8) {
    return res.status(400).json({ error: 'Veuillez saisir un numéro de téléphone valide.' });
  }
  if (city.length < 2) {
    return res.status(400).json({
      error: 'Veuillez indiquer votre ville, code postal ou Point Relais.',
    });
  }

  // Recompute subtotal, GTA 6 eligibility, discount & shipping purely server-side
  const subtotal =
    Math.round(
      resolvedCart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) * 100
    ) / 100;

  const hasNightGaragePack = resolvedCart.some((item) =>
    isGtaPromoPackId(item.product.id)
  );
  const gtaUnlocked = hasNightGaragePack;

  let chosenConsole = '';
  if (gtaUnlocked) {
    if (typeof gtaConsole !== 'string' || !ALLOWED_GTA_CONSOLES.has(gtaConsole)) {
      return res.status(400).json({
        error: 'Veuillez choisir votre console (PS5 ou Xbox Series) pour votre jeu GTA 6 offert.',
      });
    }
    chosenConsole = gtaConsole;
  }

  const christmasDiscount =
    !gtaUnlocked && subtotal >= CHRISTMAS_DISCOUNT_THRESHOLD_EUR
      ? Math.round(subtotal * 0.05 * 100) / 100
      : 0;

  let shippingCost = 0;
  if (deliveryMode === 'relay') {
    const shipping = calculateCartShipping(resolvedCart, subtotal, FREE_RELAY_THRESHOLD_EUR);
    if (shipping.isPallet || shipping.relayShippingCost === null) {
      return res.status(400).json({
        error:
          'Livraison sur devis (colis supérieur à 30 kg ou palette) : le paiement en ligne n’est pas disponible pour ce panier.',
      });
    }
    shippingCost = shipping.relayShippingCost;
  }

  const lineItems = resolvedCart.map((item) => ({
    price_data: {
      currency: 'eur',
      product_data: {
        name: `${item.product.name} (${item.product.sku})`.slice(0, 250),
      },
      unit_amount: Math.round(item.product.price * 100),
    },
    quantity: item.quantity,
  }));

  if (gtaUnlocked) {
    lineItems.push({
      price_data: {
        currency: 'eur',
        product_data: {
          name: `GTA 6 offert – Édition Standard (${chosenConsole})`,
        },
        unit_amount: 0,
      },
      quantity: 1,
    });
  }

  if (deliveryMode === 'relay' && shippingCost > 0) {
    lineItems.push({
      price_data: {
        currency: 'eur',
        product_data: {
          name: 'Livraison Point Relais (Mondial Relay)',
        },
        unit_amount: Math.round(shippingCost * 100),
      },
      quantity: 1,
    });
  }

  const itemsSummary = resolvedCart
    .map((i) => `${i.quantity}x ${i.product.sku} ${i.product.name}`)
    .join(' | ');

  const sanitizedNotes = typeof notes === 'string' ? notes.trim().slice(0, 450) : '';

  try {
    let discounts;
    if (christmasDiscount > 0) {
      const discountCents = Math.round(christmasDiscount * 100);
      if (discountCents > 0) {
        const coupon = await stripe.coupons.create({
          amount_off: discountCents,
          currency: 'eur',
          duration: 'once',
          name: 'Offre Noël -5 % (dès 300 €)',
        });
        discounts = [{ coupon: coupon.id }];
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'fr',
      line_items: lineItems,
      ...(discounts ? { discounts } : {}),
      customer_email: email,
      phone_number_collection: { enabled: true },
      metadata: {
        deliveryMode,
        gtaGift: gtaUnlocked ? 'oui' : 'non',
        gtaConsole: chosenConsole,
        customerName: fullName.slice(0, 450),
        phone: phone.slice(0, 100),
        city: city.slice(0, 450),
        notes: sanitizedNotes,
        items: itemsSummary.slice(0, 450),
      },
      success_url: `${SITE_ORIGIN}/commande-confirmee?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_ORIGIN}/outillage?paiement=annule`,
    });

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Stripe Checkout session creation failed:', err?.type || 'error', err?.message || '');
    return res.status(502).json({
      error:
        'Impossible d’ouvrir la page de paiement sécurisée pour le moment. Vous pouvez réessayer ou envoyer votre commande sans payer.',
    });
  }
});

// Verify Stripe Checkout Session for confirmation page
app.get('/api/checkout-session/:id', async (req, res) => {
  if (!stripe) {
    return res.status(503).json({
      error: 'Le paiement en ligne par carte est désactivé sur ce serveur.',
    });
  }

  const sessionId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  if (!/^cs_(test|live)_[a-zA-Z0-9]{10,200}$/.test(sessionId)) {
    return res.status(400).json({ error: 'Identifiant de session invalide.' });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return res.status(200).json({
      status: session.status,
      amount_total: session.amount_total,
      customer_email: session.customer_details?.email || session.customer_email || null,
    });
  } catch (err) {
    console.error('Stripe session lookup failed:', err?.type || 'error', err?.message || '');
    return res.status(404).json({
      error: 'Session de paiement introuvable.',
    });
  }
});

// SPA catch-all fallback to index.html (must stay LAST)
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`WAM Auto server running on port ${PORT}`);
});
