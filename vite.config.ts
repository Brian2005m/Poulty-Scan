import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: '/Poulty-Scan/',
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: '/Poulty-Scan/',
          name: 'Offline Poultry Disease Detector',
          short_name: 'PoultryScan',
          description: 'On-device poultry fecal screening and offline veterinary reference guide.',
          theme_color: '#1B6B4A',
          background_color: '#F7F8F6',
          display: 'standalone',
          start_url: '/Poulty-Scan/',
          scope: '/Poulty-Scan/',
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Unwrap Tailwind v4 @layer blocks so Android System WebView < 99 and Safari < 15.4
      // apply all layout and utility styles cleanly instead of dropping @layer blocks.
      {
        name: 'unwrap-css-layers',
        apply: 'build',
        generateBundle(_options, bundle): void {
          const stripLayerDeclarations = (input: string) =>
            input.replace(/@layer\s+[a-zA-Z0-9_,\s-]+;/g, '');

          const unwrapLayerBlocks = (input: string): string => {
            let css = stripLayerDeclarations(input);
            let searchFrom = 0;

            while (true) {
              const match = /@layer\s+[a-zA-Z0-9_-]+\s*\{/g;
              match.lastIndex = searchFrom;
              const found = match.exec(css);
              if (!found) break;

              const openBraceIdx = found.index + found[0].length - 1;
              let depth = 0;
              let inSingle = false;
              let inDouble = false;
              let inComment = false;
              let closeBraceIdx = -1;

              for (let i = openBraceIdx; i < css.length; i++) {
                const ch = css[i];
                const prev = i > 0 ? css[i - 1] : '';
                const next = i + 1 < css.length ? css[i + 1] : '';

                if (inComment) {
                  if (ch === '*' && next === '/') {
                    inComment = false;
                    i++;
                  }
                  continue;
                }
                if (inSingle) {
                  if (ch === "'" && prev !== '\\') inSingle = false;
                  continue;
                }
                if (inDouble) {
                  if (ch === '"' && prev !== '\\') inDouble = false;
                  continue;
                }
                if (ch === '/' && next === '*') {
                  inComment = true;
                  i++;
                  continue;
                }
                if (ch === "'") {
                  inSingle = true;
                  continue;
                }
                if (ch === '"') {
                  inDouble = true;
                  continue;
                }
                if (ch === '{') depth++;
                else if (ch === '}') {
                  depth--;
                  if (depth === 0) {
                    closeBraceIdx = i;
                    break;
                  }
                }
              }

              if (closeBraceIdx === -1) break;

              const inner = css.slice(openBraceIdx + 1, closeBraceIdx);
              css = css.slice(0, found.index) + inner + css.slice(closeBraceIdx + 1);
              searchFrom = found.index;
            }

            return css;
          };

          for (const asset of Object.values(bundle)) {
            if (asset.type === 'asset' && asset.fileName.endsWith('.css') && typeof asset.source === 'string') {
              asset.source = unwrapLayerBlocks(asset.source);
            }
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: ['es2018', 'chrome67', 'safari12'],
      cssTarget: ['chrome67', 'safari12'],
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
