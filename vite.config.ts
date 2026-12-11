import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {resolveIncludeDrafts} from './scripts/insightsEnv.ts';

export default defineConfig(({command}) => {
  // Draft Insights articles are built only for local development and protected Previews.
  // In every other build (including Vercel Production) the draft modules are swapped for an
  // empty stand-in, so draft text can never reach the client bundle.
  const includeDrafts = resolveIncludeDrafts(process.env, command);
  let outDir = 'dist';
  return {
    define: {
      __INSIGHTS_DRAFTS__: JSON.stringify(includeDrafts),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'resolve-out-dir',
        apply: 'build',
        configResolved(config): void {
          outDir = config.build.outDir;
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
          const distDir = path.resolve(__dirname, outDir);
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Vercel serves /404.html with a real 404 status for any URL that is not an
      // explicit route in vercel.json. The SPA shell renders the in-app 404 page.
      {
        name: 'spa-404-fallback',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const indexHtml = path.resolve(__dirname, outDir, 'index.html');
          if (fs.existsSync(indexHtml)) {
            fs.copyFileSync(indexHtml, path.resolve(__dirname, outDir, '404.html'));
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@insights-drafts': path.resolve(
          __dirname,
          includeDrafts ? 'src/content/insights/drafts/index.ts' : 'src/content/insights/drafts/none.ts',
        ),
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
