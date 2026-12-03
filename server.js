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

// Sodise product image proxy + disk cache (14-day TTL, max 6 MB, max 4 concurrent downloads)
const IMAGE_CACHE_DIR = path.resolve(__dirname, 'image-cache');
const IMAGE_CACHE_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
const IMAGE_CACHE_MAX_BYTES = 6 * 1024 * 1024;
const IMAGE_FETCH_TIMEOUT_MS = 12000;
const IMAGE_MAX_CONCURRENT_DOWNLOADS = 4;
const SODISE_REF_REGEX = /^[A-Za-z0-9.]{3,20}$/;
const SODISE_IMG_PATH_REGEX =
  /sylius_shop_product_original\/([0-9a-f]{2}\/[0-9a-f]{2}\/[0-9a-f]+\.(?:jpg|jpeg|png|webp))/;

try {
  fs.mkdirSync(IMAGE_CACHE_DIR, { recursive: true });
} catch (err) {
  console.error('Failed to create image-cache directory:', err?.message || err);
}

const inFlightImageFetches = new Map();
let activeImageDownloads = 0;
const pendingImageQueue = [];

function runWithSodiseConcurrencyLimit(taskFn) {
  return new Promise((resolve, reject) => {
    const execute = async () => {
      activeImageDownloads += 1;
      try {
        resolve(await taskFn());
      } catch (err) {
        reject(err);
      } finally {
        activeImageDownloads -= 1;
        const nextTask = pendingImageQueue.shift();
        if (nextTask) nextTask();
      }
    };

    if (activeImageDownloads < IMAGE_MAX_CONCURRENT_DOWNLOADS) {
      execute();
    } else {
      pendingImageQueue.push(execute);
    }
  });
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), IMAGE_FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      redirect: 'follow',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function downloadAndCacheSodiseImage(ref, cachePath) {
  if (inFlightImageFetches.has(ref)) {
    return inFlightImageFetches.get(ref);
  }

  const job = runWithSodiseConcurrencyLimit(async () => {
    const searchUrl = `https://www.sodise.com/search/${encodeURIComponent(ref)}`;
    const searchRes = await fetchWithTimeout(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WAMAutoBot/1.0)',
        'Accept-Language': 'fr-FR',
      },
    });
    if (!searchRes.ok) {
      throw new Error(`Search HTTP ${searchRes.status}`);
    }

    const html = await searchRes.text();
    const match = html.match(SODISE_IMG_PATH_REGEX);
    if (!match || !match[1]) {
      throw new Error('No image path found in search HTML');
    }

    const imgUrl = `https://www.sodise.com/media/cache/resolve/sylius_shop_product_original/${match[1]}`;
    const imgRes = await fetchWithTimeout(imgUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WAMAutoBot/1.0)',
        'Accept-Language': 'fr-FR',
      },
    });
    if (!imgRes.ok) {
      throw new Error(`Image HTTP ${imgRes.status}`);
    }

    const contentType = String(imgRes.headers.get('content-type') || '').toLowerCase();
    if (!contentType.startsWith('image/')) {
      throw new Error(`Unexpected content-type: ${contentType || 'missing'}`);
    }

    const contentLengthHeader = Number(imgRes.headers.get('content-length') || 0);
    if (Number.isFinite(contentLengthHeader) && contentLengthHeader > IMAGE_CACHE_MAX_BYTES) {
      throw new Error(`Image content-length exceeds 6 MB (${contentLengthHeader})`);
    }

    const arrayBuf = await imgRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    if (buffer.byteLength === 0 || buffer.byteLength > IMAGE_CACHE_MAX_BYTES) {
      throw new Error(`Invalid image size (${buffer.byteLength} bytes)`);
    }

    const tmpPath = `${cachePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.promises.writeFile(tmpPath, buffer);
    await fs.promises.rename(tmpPath, cachePath);
    return buffer;
  }).finally(() => {
    inFlightImageFetches.delete(ref);
  });

  inFlightImageFetches.set(ref, job);
  return job;
}

app.get('/img/p/:ref.jpg', async (req, res) => {
  const ref = typeof req.params.ref === 'string' ? req.params.ref.trim() : '';
  if (!SODISE_REF_REGEX.test(ref) || ref.includes('..')) {
    return res.redirect(302, '/img/placeholder.svg');
  }

  const cachePath = path.resolve(IMAGE_CACHE_DIR, `${ref}.jpg`);
  if (!cachePath.startsWith(IMAGE_CACHE_DIR + path.sep)) {
    return res.redirect(302, '/img/placeholder.svg');
  }

  let hasStaleCache = false;
  try {
    const stat = await fs.promises.stat(cachePath);
    if (stat.isFile() && stat.size > 0) {
      hasStaleCache = true;
      const ageMs = Date.now() - stat.mtimeMs;
      if (ageMs < IMAGE_CACHE_MAX_AGE_MS) {
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('Cache-Control', 'public, max-age=604800');
        return res.sendFile(cachePath);
      }
    }
  } catch {
    // Cache miss
  }

  try {
    const buffer = await downloadAndCacheSodiseImage(ref, cachePath);
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=604800');
    return res.status(200).send(buffer);
  } catch (err) {
    console.warn(`[img-cache] Failed for ref ${ref}: ${err?.message || err}`);
    if (hasStaleCache) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=604800');
      return res.sendFile(cachePath, (sendErr) => {
        if (sendErr && !res.headersSent) {
          res.redirect(302, '/img/placeholder.svg');
        }
      });
    }
    return res.redirect(302, '/img/placeholder.svg');
  }
});

app.get('/img/p/*', (_req, res) => {
  return res.redirect(302, '/img/placeholder.svg');
});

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
