import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';
import { extractPackRefs, extractProductRef, TOOLS_CATALOG } from './src/data/toolsData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function catalogPricesPlugin(): Plugin {
  return {
    name: 'wam-catalog-prices-json',
    generateBundle() {
      const singleWeightByRef = new Map<string, number>();
      for (const item of TOOLS_CATALOG) {
        if (!item.isPack && typeof item.weightKg === 'number' && item.weightKg > 0) {
          singleWeightByRef.set(extractProductRef(item.sku), item.weightKg);
        }
      }

      const resolveComponentWeights = (sku: string, isPack?: boolean): number[] | undefined => {
        if (!isPack) return undefined;
        const refs = extractPackRefs(sku);
        if (refs.length === 0) return undefined;
        const weights: number[] = [];
        for (const ref of refs) {
          const w = singleWeightByRef.get(ref);
          if (typeof w !== 'number' || w <= 0) {
            return undefined;
          }
          weights.push(w);
        }
        return weights;
      };

      const entries = [];
      for (const product of TOOLS_CATALOG) {
        entries.push({
          id: product.id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          weightKg: product.weightKg,
          componentWeightsKg: resolveComponentWeights(product.sku, product.isPack),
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
