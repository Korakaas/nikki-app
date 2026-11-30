import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'

// Numéro de version affiché en bas de Réglages (S18.21) : nombre de livraisons (commits), date de construction
// à l'heure de Paris et code court du dernier commit. Tout se calcule seul à chaque construction.
function git(cmd: string, fallback: string): string {
  try {
    return execSync(`git ${cmd}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return fallback
  }
}
const built = new Date().toLocaleString('fr-FR', {
  timeZone: 'Europe/Paris',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const APP_VERSION = {
  number: git('rev-list --count HEAD', '0'),
  date: built.replace(',', ''),
  commit: git('rev-parse --short HEAD', 'local'),
}

// Règle de sécurité du navigateur (S16.5) : ce que la page de 日記 a le droit de charger et d'envoyer.
// GitHub Pages ne permet pas d'en-têtes : elle passe par une balise <meta>, sur la version construite seulement
// (en développement, Vite a besoin de scripts écrits dans la page). Le petit script de thème d'index.html est
// autorisé par son empreinte, calculée à chaque construction. Voir README, « Sécurité ».
function contentSecurityPolicy(): Plugin {
  return {
    name: 'nikki-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
          // Le navigateur calcule l'empreinte avec des fins de ligne « \n », même si le fichier est en CRLF.
          (m) => `'sha256-${createHash('sha256').update(m[1].replace(/\r\n/g, '\n')).digest('base64')}'`,
        )
        const policy = [
          "default-src 'none'",
          ["script-src 'self'", ...hashes].join(' '),
          "style-src 'self'",
          // data: et blob: : les photos du journal ; data: pour les petits morceaux de polices intégrés.
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          // Le seul autre site contacté : l'API de Claude.
          "connect-src 'self' https://api.anthropic.com",
          "manifest-src 'self'",
          "worker-src 'self'",
          "base-uri 'none'",
          "form-action 'none'",
        ].join('; ')
        const charset = '<meta charset="UTF-8" />'
        if (!html.includes(charset)) throw new Error('index.html : balise charset introuvable, règle de sécurité non posée')
        return html.replace(charset, `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
      },
    },
  }
}

// base './' : l'appli peut être hébergée à la racine ou dans un sous-dossier
// (ex. GitHub Pages : https://<user>.github.io/nikki-app/).
export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(APP_VERSION) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      workbox: {
        // Les polices japonaises sont découpées en ~120 fichiers : on les garde
        // tous en cache pour que l'appli s'affiche bien hors-ligne.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      manifest: {
        name: '日記 – Journal de japonais',
        short_name: '日記',
        description: 'Un petit journal quotidien en japonais, avec correction.',
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f1ecdd',
        theme_color: '#f1ecdd',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
    contentSecurityPolicy(),
  ],
})
