import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';
import { TOOLS_CATALOG } from './src/data/toolsData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function catalogPricesPlugin(): Plugin {
  return {
    name: 'wam-catalog-prices-json',
    generateBundle() {
      const entries = [];
      for (const product of TOOLS_CATALOG) {
        entries.push({
          id: product.id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          weightKg: product.weightKg,
          shippingRelayPrice: product.shippingRelayPrice,
          shippingHomePrice: product.shippingHomePrice,
          shippingNote: product.shippingNote,
          isPack: Boolean(product.isPack),
        });

        if (Array.isArray(product.variants)) {
          for (const variant of product.variants) {
            entries.push({
              id: `${product.id}__${variant.id}`,
              name: `${product.name.replace(' (Personnalisable)', '')} — ${
                variant.topLabel
                  ? `${variant.versionLabel} · ${variant.topLabel}`
                  : variant.versionLabel
              }`,
              sku: variant.sku,
              price: variant.price,
              weightKg: variant.weightKg ?? product.weightKg,
              shippingRelayPrice: product.shippingRelayPrice,
              shippingHomePrice: product.shippingHomePrice,
              shippingNote: product.shippingNote,
              isPack: Boolean(product.isPack),
            });
          }
        }
      }

      this.emitFile({
        type: 'asset',
        fileName: 'catalog-prices.json',
        source: JSON.stringify(entries),
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), catalogPricesPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
