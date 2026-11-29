import { writeFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Cloudflare Pages 的 SPA fallback；Netlify 由 netlify.toml 處理。 */
function cloudflarePages(): Plugin {
  return {
    name: 'hush-cloudflare-pages',
    apply: 'build',
    closeBundle() {
      if (process.env.BUILD_TARGET !== 'pages') return;
      writeFileSync(fileURLToPath(new URL('./dist/_redirects', import.meta.url)), '/* /index.html 200\n');
    },
  };
}

/**
 * 每次建置一個版本號：寫進前端程式（__HUSH_BUILD__）與 dist/version.json。
 * 前端比對兩者，發現伺服器上有新版本時提示重新整理（手機分頁常常幾天不重新載入）。
 */
const BUILD_ID = `${(process.env.COMMIT_REF ?? 'local').slice(0, 12)}-${Date.now().toString(36)}`;

function versionFile(): Plugin {
  return {
    name: 'hush-version-file',
    apply: 'build',
    closeBundle() {
      writeFileSync(
        fileURLToPath(new URL('./dist/version.json', import.meta.url)),
        `${JSON.stringify({ build: BUILD_ID })}\n`,
      );
    },
  };
}

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL('./web', import.meta.url)),
  test: {
    root: projectRoot,
    include: ['tests/**/*.test.ts'],
  },
  define: { __HUSH_BUILD__: JSON.stringify(BUILD_ID) },
  plugins: [react(), tailwindcss(), cloudflarePages(), versionFile()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://127.0.0.1:8787' },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': { target: 'http://127.0.0.1:8787' },
    },
  },
});