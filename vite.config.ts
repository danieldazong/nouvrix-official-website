import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {pagesWithOwnHead, renderPageHead} from './src/staticHead';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Link previews don't run JavaScript, so pages with their own sharing image also get a
      // copy of index.html with their metadata already in the <head>. The app is unchanged.
      {
        name: 'static-page-heads',
        apply: 'build',
        closeBundle(error?: Error): void {
          const distDir = path.resolve(__dirname, 'dist');
          const shell = path.join(distDir, 'index.html');
          if (error || !fs.existsSync(shell)) {
            return;
          }
          const html = fs.readFileSync(shell, 'utf8');
          for (const page of pagesWithOwnHead()) {
            const dir = path.join(distDir, page.path);
            fs.mkdirSync(dir, {recursive: true});
            fs.writeFileSync(path.join(dir, 'index.html'), renderPageHead(html, page.route));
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
      // Vercel serves /404.html with a real 404 status for any URL that is not an
      // explicit route in vercel.json. The SPA shell renders the in-app 404 page.
      {
        name: 'spa-404-fallback',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const indexHtml = path.resolve(__dirname, 'dist/index.html');
          if (fs.existsSync(indexHtml)) {
            fs.copyFileSync(indexHtml, path.resolve(__dirname, 'dist/404.html'));
          }
        },
      },
    ],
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
