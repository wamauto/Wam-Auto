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

// In-memory rate limiters
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const checkoutRateLimits = new Map();
const BOXTAL_RATE_LIMIT_MAX_REQUESTS = 30;
const boxtalRateLimits = new Map();

function checkRateLimit(rateMap, ip, maxRequests) {
  const now = Date.now();
  if (rateMap.size > 1000) {
    for (const [key, timestamps] of rateMap.entries()) {
      const fresh = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        rateMap.delete(key);
      } else {
        rateMap.set(key, fresh);
      }
    }
  }

  const existing = rateMap.get(ip) || [];
  const recent = existing.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= maxRequests) {
    rateMap.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateMap.set(ip, recent);
  return false;
}

function isRateLimited(ip) {
  return checkRateLimit(checkoutRateLimits, ip, RATE_LIMIT_MAX_REQUESTS);
}

// Boxtal Parcel Point Map credentials & token cache (server-side only)
const boxtalAccessKey =
  typeof process.env.BOXTAL_MAP_ACCESS_KEY === 'string'
    ? process.env.BOXTAL_MAP_ACCESS_KEY.trim()
    : '';
const boxtalSecretKey =
  typeof process.env.BOXTAL_MAP_SECRET_KEY === 'string'
    ? process.env.BOXTAL_MAP_SECRET_KEY.trim()
    : '';
const isBoxtalEnabled = Boolean(boxtalAccessKey && boxtalSecretKey);
const BOXTAL_DEFAULT_TTL_MS = 30 * 60 * 1000;
const BOXTAL_REFRESH_MARGIN_MS = 60 * 1000;
let cachedBoxtalToken = null;
let inFlightBoxtalTokenPromise = null;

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

const PLACEHOLDER_SVG_FALLBACK =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f3f4f6"/><text x="200" y="155" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#4b5563">Photo bientôt disponible</text></svg>';

function getPlaceholderSvgBuffer() {
  const candidates = [
    path.join(__dirname, 'public', 'img', 'placeholder.svg'),
    path.join(__dirname, 'dist', 'img', 'placeholder.svg'),
  ];
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        return fs.readFileSync(filePath);
      }
    } catch {
      // Try next candidate
    }
  }
  return Buffer.from(PLACEHOLDER_SVG_FALLBACK, 'utf8');
}

function sendPlaceholderSvg(res) {
  const svgBuf = getPlaceholderSvgBuffer();
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).send(svgBuf);
}

function detectImageContentType(buffer, fallbackType = 'image/jpeg') {
  if (Buffer.isBuffer(buffer) && buffer.byteLength >= 12) {
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    ) {
      return 'image/png';
    }
    // JPEG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return 'image/jpeg';
    }
    // WEBP: RIFF....WEBP
    if (
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    ) {
      return 'image/webp';
    }
    // GIF: GIF87a / GIF89a
    if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) {
      return 'image/gif';
    }
  }
  const normalized = String(fallbackType || '').split(';')[0].trim().toLowerCase();
  if (
    normalized === 'image/jpeg' ||
    normalized === 'image/png' ||
    normalized === 'image/webp' ||
    normalized === 'image/gif'
  ) {
    return normalized;
  }
  return 'image/jpeg';
}

async function detectCachedImageContentType(filePath) {
  let handle;
  try {
    handle = await fs.promises.open(filePath, 'r');
    const head = Buffer.alloc(12);
    const { bytesRead } = await handle.read(head, 0, 12, 0);
    return detectImageContentType(head.subarray(0, bytesRead));
  } catch {
    return 'image/jpeg';
  } finally {
    if (handle) {
      await handle.close().catch(() => {});
    }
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

    const rawContentType = String(imgRes.headers.get('content-type') || '').toLowerCase();
    if (!rawContentType.startsWith('image/')) {
      throw new Error(`Unexpected content-type: ${rawContentType || 'missing'}`);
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

    const detectedType = detectImageContentType(buffer, rawContentType);
    const tmpPath = `${cachePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.promises.writeFile(tmpPath, buffer);
    await fs.promises.rename(tmpPath, cachePath);
    return { buffer, contentType: detectedType };
  }).finally(() => {
    inFlightImageFetches.delete(ref);
  });

  inFlightImageFetches.set(ref, job);
  return job;
}

app.get('/api/img/:ref', async (req, res) => {
  const ref = typeof req.params.ref === 'string' ? req.params.ref.trim() : '';
  if (!SODISE_REF_REGEX.test(ref) || ref.includes('..')) {
    return sendPlaceholderSvg(res);
  }

  const cachePath = path.resolve(IMAGE_CACHE_DIR, `${ref}.jpg`);
  if (!cachePath.startsWith(IMAGE_CACHE_DIR + path.sep)) {
    return sendPlaceholderSvg(res);
  }

  let hasStaleCache = false;
  try {
    const stat = await fs.promises.stat(cachePath);
    if (stat.isFile() && stat.size > 0) {
      hasStaleCache = true;
      const ageMs = Date.now() - stat.mtimeMs;
      if (ageMs < IMAGE_CACHE_MAX_AGE_MS) {
        const mimeType = await detectCachedImageContentType(cachePath);
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Cache-Control', 'public, max-age=604800');
        return res.sendFile(cachePath);
      }
    }
  } catch {
    // Cache miss
  }

  try {
    const { buffer, contentType } = await downloadAndCacheSodiseImage(ref, cachePath);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=604800');
    return res.status(200).send(buffer);
  } catch (err) {
    console.warn(`[img-cache] Failed for ref ${ref}: ${err?.message || err}`);
    if (hasStaleCache) {
      const mimeType = await detectCachedImageContentType(cachePath);
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Cache-Control', 'public, max-age=604800');
      return res.sendFile(cachePath, (sendErr) => {
        if (sendErr && !res.headersSent) {
          sendPlaceholderSvg(res);
        }
      });
    }
    return sendPlaceholderSvg(res);
  }
});

app.get('/api/img/*', (_req, res) => {
  return sendPlaceholderSvg(res);
});

app.get('/api/img-debug/:ref', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ref = typeof req.params.ref === 'string' ? req.params.ref.trim() : '';
  const result = {
    ref,
    cache: 'miss',
    sodiseStatus: null,
    foundPath: null,
    imageStatus: null,
    contentType: null,
    bytes: 0,
    error: null,
  };

  if (!SODISE_REF_REGEX.test(ref) || ref.includes('..')) {
    result.error = 'Invalid ref format';
    return res.status(400).json(result);
  }

  const cachePath = path.resolve(IMAGE_CACHE_DIR, `${ref}.jpg`);
  if (cachePath.startsWith(IMAGE_CACHE_DIR + path.sep)) {
    try {
      const stat = await fs.promises.stat(cachePath);
      if (stat.isFile() && stat.size > 0 && Date.now() - stat.mtimeMs < IMAGE_CACHE_MAX_AGE_MS) {
        result.cache = 'hit';
      }
    } catch {
      // Cache miss
    }
  }

  try {
    const searchUrl = `https://www.sodise.com/search/${encodeURIComponent(ref)}`;
    const searchRes = await fetchWithTimeout(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WAMAutoBot/1.0)',
        'Accept-Language': 'fr-FR',
      },
    });
    result.sodiseStatus = searchRes.status;
    if (!searchRes.ok) {
      result.error = `Search HTTP ${searchRes.status}`;
      return res.status(200).json(result);
    }

    const html = await searchRes.text();
    const match = html.match(SODISE_IMG_PATH_REGEX);
    if (!match || !match[1]) {
      result.error = 'No image path found in search HTML';
      return res.status(200).json(result);
    }
    result.foundPath = match[1];

    const imgUrl = `https://www.sodise.com/media/cache/resolve/sylius_shop_product_original/${match[1]}`;
    const imgRes = await fetchWithTimeout(imgUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WAMAutoBot/1.0)',
        'Accept-Language': 'fr-FR',
      },
    });
    result.imageStatus = imgRes.status;
    result.contentType = imgRes.headers.get('content-type') || null;

    if (!imgRes.ok) {
      result.error = `Image HTTP ${imgRes.status}`;
      return res.status(200).json(result);
    }

    const contentLengthHeader = Number(imgRes.headers.get('content-length') || 0);
    if (Number.isFinite(contentLengthHeader) && contentLengthHeader > IMAGE_CACHE_MAX_BYTES) {
      result.error = `Image content-length exceeds 6 MB (${contentLengthHeader})`;
      return res.status(200).json(result);
    }

    const arrayBuf = await imgRes.arrayBuffer();
    result.bytes = arrayBuf.byteLength;
    if (result.bytes > IMAGE_CACHE_MAX_BYTES) {
      result.error = `Image size exceeds 6 MB (${result.bytes} bytes)`;
    }
  } catch (err) {
    result.error = String(err?.message || err || 'Unknown error').slice(0, 200);
  }

  return res.status(200).json(result);
});

app.get('/img/p/:ref.jpg', (req, res) => {
  const ref = typeof req.params.ref === 'string' ? req.params.ref.trim() : '';
  if (!SODISE_REF_REGEX.test(ref) || ref.includes('..')) {
    return sendPlaceholderSvg(res);
  }
  return res.redirect(301, `/api/img/${encodeURIComponent(ref)}`);
});

app.get('/img/p/*', (_req, res) => {
  return sendPlaceholderSvg(res);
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

// Public Boxtal map capability check (boolean only, no external call)
app.get('/api/boxtal/status', (_req, res) => {
  res.status(200).json({ enabled: isBoxtalEnabled });
});

// Short-lived Boxtal map access token (server caches until 60s before expiry, rate-limited 30 req / 10 min / IP)
async function getBoxtalMapAccessToken() {
  if (cachedBoxtalToken && Date.now() < cachedBoxtalToken.expiresAtMs) {
    return cachedBoxtalToken.accessToken;
  }
  if (inFlightBoxtalTokenPromise) {
    return inFlightBoxtalTokenPromise;
  }

  const basicAuth = Buffer.from(`${boxtalAccessKey}:${boxtalSecretKey}`).toString('base64');

  inFlightBoxtalTokenPromise = (async () => {
    const tokenRes = await fetchWithTimeout('https://api.boxtal.com/iam/account-app/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: '{}',
    });

    if (!tokenRes.ok) {
      throw new Error(`Boxtal IAM HTTP ${tokenRes.status}`);
    }

    const data = await tokenRes.json().catch(() => null);
    const accessToken =
      typeof data?.accessToken === 'string'
        ? data.accessToken.trim()
        : typeof data?.access_token === 'string'
          ? data.access_token.trim()
          : '';

    if (!accessToken) {
      throw new Error('Boxtal IAM response missing accessToken');
    }

    const rawExpires = Number(data?.expiresIn ?? data?.expires_in);
    let ttlMs = BOXTAL_DEFAULT_TTL_MS;
    if (Number.isFinite(rawExpires) && rawExpires > 0) {
      ttlMs = rawExpires > 1e11 ? Math.max(0, rawExpires - Date.now()) : rawExpires * 1000;
    }

    const effectiveCacheMs = Math.max(0, ttlMs - BOXTAL_REFRESH_MARGIN_MS);
    cachedBoxtalToken = {
      accessToken,
      expiresAtMs: Date.now() + effectiveCacheMs,
    };

    return accessToken;
  })().finally(() => {
    inFlightBoxtalTokenPromise = null;
  });

  return inFlightBoxtalTokenPromise;
}

app.get('/api/boxtal/map-token', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (!isBoxtalEnabled) {
    return res.status(503).json({ enabled: false });
  }

  const clientIp = String(req.ip || req.socket?.remoteAddress || 'unknown');
  if (checkRateLimit(boxtalRateLimits, clientIp, BOXTAL_RATE_LIMIT_MAX_REQUESTS)) {
    return res.status(429).json({
      enabled: false,
      error: 'Trop de requêtes carte. Merci de patienter quelques minutes avant de réessayer.',
    });
  }

  try {
    const accessToken = await getBoxtalMapAccessToken();
    return res.status(200).json({ enabled: true, accessToken });
  } catch (err) {
    console.warn('[boxtal] Token retrieval failed:', err?.message || 'error');
    return res.status(503).json({ enabled: false });
  }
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
  const { items, deliveryMode, customer, gtaConsole, notes, relayPoint, cocolisAccepted } = body;

  // Validate deliveryMode: 'pickup', 'relay', 'relay_cocolis', or 'home_cocolis' allowed for online payment
  const ALLOWED_DELIVERY_MODES = new Set(['pickup', 'relay', 'relay_cocolis', 'home_cocolis']);
  if (!ALLOWED_DELIVERY_MODES.has(deliveryMode)) {
    return res.status(400).json({
      error:
        'Le paiement en ligne par carte est disponible pour la remise en main propre (MEL), le Point Relais Mondial Relay ou la livraison mixte Mondial Relay + Cocolis.',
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

  const shipping = calculateCartShipping(resolvedCart, subtotal, FREE_RELAY_THRESHOLD_EUR);

  if (shipping.hasCocolis) {
    if (deliveryMode === 'relay') {
      return res.status(400).json({
        error:
          'Ce panier contient des articles lourds expédiés via Cocolis : choisissez une livraison incluant Cocolis ou le retrait sur place.',
      });
    }
    if (deliveryMode === 'relay_cocolis' && shipping.mondialRelayParcelCount === 0) {
      return res.status(400).json({
        error:
          'Aucun colis Mondial Relay dans ce panier : sélectionnez la livraison via Cocolis ou le retrait sur place.',
      });
    }
    if (
      (deliveryMode === 'relay_cocolis' || deliveryMode === 'home_cocolis') &&
      cocolisAccepted !== true
    ) {
      return res.status(400).json({
        error:
          'Veuillez cocher la case confirmant que la livraison des articles lourds sera facturée séparément sur devis (Cocolis).',
      });
    }
  } else if (deliveryMode === 'relay_cocolis' || deliveryMode === 'home_cocolis') {
    return res.status(400).json({
      error: 'Aucun article lourd Cocolis dans ce panier : utilisez le mode Point Relais ou main propre.',
    });
  }

  const requiresRelayPoint =
    (deliveryMode === 'relay' || deliveryMode === 'relay_cocolis') &&
    shipping.mondialRelayParcelCount > 0;

  let relayPointSummary = '';
  if (requiresRelayPoint) {
    if (!relayPoint || typeof relayPoint !== 'object') {
      return res.status(400).json({
        error: 'Veuillez sélectionner votre Point Relais Mondial Relay avant de payer.',
      });
    }
    const cleanedRelay = {};
    for (const key of ['code', 'name', 'address', 'zipCode', 'city']) {
      const val = relayPoint[key];
      if (val !== undefined && typeof val !== 'string') {
        return res.status(400).json({ error: 'Format du Point Relais invalide.' });
      }
      const trimmed = typeof val === 'string' ? val.trim() : '';
      if (trimmed.length > 200) {
        return res.status(400).json({
          error: 'Les champs du Point Relais ne doivent pas dépasser 200 caractères.',
        });
      }
      cleanedRelay[key] = trimmed;
    }
    if (!cleanedRelay.name && !cleanedRelay.address && !cleanedRelay.code) {
      return res.status(400).json({
        error: 'Veuillez sélectionner ou indiquer un Point Relais Mondial Relay.',
      });
    }
    const cpCity = [cleanedRelay.zipCode, cleanedRelay.city].filter(Boolean).join(' ');
    relayPointSummary = [cleanedRelay.code, cleanedRelay.name, cleanedRelay.address, cpCity]
      .filter(Boolean)
      .join(' – ')
      .slice(0, 450);
  }

  let shippingCost = 0;
  if (deliveryMode === 'relay') {
    if (shipping.mondialRelayParcelCount === 0 || typeof shipping.relayShippingCost !== 'number') {
      return res.status(400).json({
        error:
          'Le Point Relais est disponible uniquement pour les colis jusqu’à 30 kg emballés.',
      });
    }
    shippingCost = shipping.relayShippingCost;
  } else if (deliveryMode === 'relay_cocolis') {
    shippingCost = typeof shipping.relayShippingCost === 'number' ? shipping.relayShippingCost : 0;
  } else if (deliveryMode === 'home_cocolis') {
    shippingCost =
      shipping.mondialRelayParcelCount > 0 && typeof shipping.homeShippingCost === 'number'
        ? shipping.homeShippingCost
        : 0;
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

  if (deliveryMode !== 'pickup' && shippingCost > 0) {
    lineItems.push({
      price_data: {
        currency: 'eur',
        product_data: {
          name: `Livraison Mondial Relay – ${shipping.mondialRelayParcelCount} colis`.slice(0, 250),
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
  const isCocolisOrder = shipping.hasCocolis && deliveryMode !== 'pickup';
  const collectShippingAddress = deliveryMode === 'home_cocolis' || isCocolisOrder;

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
      ...(collectShippingAddress
        ? { shipping_address_collection: { allowed_countries: ['FR'] } }
        : {}),
      customer_email: email,
      phone_number_collection: { enabled: true },
      metadata: {
        deliveryMode,
        packedWeightKg:
          typeof shipping.totalPackedWeightKg === 'number'
            ? String(shipping.totalPackedWeightKg)
            : '',
        parcelCount:
          deliveryMode !== 'pickup' && shipping.mondialRelayParcelCount > 0
            ? String(shipping.mondialRelayParcelCount)
            : '',
        mondialRelayParcels:
          deliveryMode !== 'pickup' ? String(shipping.mondialRelayParcelCount) : '0',
        cocolis: isCocolisOrder ? 'true' : 'false',
        cocolisWeightKg:
          isCocolisOrder && typeof shipping.cocolisWeightKg === 'number'
            ? String(shipping.cocolisWeightKg)
            : '',
        cocolisAccepted: isCocolisOrder ? 'oui' : 'non',
        relayPoint: relayPointSummary,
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
      delivery_mode: session.metadata?.deliveryMode || null,
      parcel_count: session.metadata?.parcelCount ? Number(session.metadata.parcelCount) : null,
      mondial_relay_parcels: session.metadata?.mondialRelayParcels
        ? Number(session.metadata.mondialRelayParcels)
        : null,
      packed_weight_kg: session.metadata?.packedWeightKg
        ? Number(session.metadata.packedWeightKg)
        : null,
      cocolis: session.metadata?.cocolis === 'true',
      cocolis_weight_kg: session.metadata?.cocolisWeightKg
        ? Number(session.metadata.cocolisWeightKg)
        : null,
      relay_point: session.metadata?.relayPoint || null,
      gta_gift:
        session.metadata?.gtaGift === 'oui' ? session.metadata?.gtaConsole || 'oui' : null,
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
