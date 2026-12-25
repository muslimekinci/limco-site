import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      {
        name: 'copy-static-github-pages-files',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) return;

          const assetsSrc = path.resolve(__dirname, 'assets');
          const assetsDest = path.resolve(distDir, 'assets');
          if (fs.existsSync(assetsSrc)) {
            fs.cpSync(assetsSrc, assetsDest, { recursive: true, force: true });
          }

          for (const filename of ['CNAME', 'robots.txt', 'sitemap.xml']) {
            const srcFile = path.resolve(__dirname, filename);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, path.resolve(distDir, filename));
            }
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          hakkimizda: path.resolve(__dirname, 'hakkimizda.html'),
          panel: path.resolve(__dirname, 'panel.html'),
          hizmetler: path.resolve(__dirname, 'hizmetler/index.html'),
          notFound: path.resolve(__dirname, '404.html'),
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
