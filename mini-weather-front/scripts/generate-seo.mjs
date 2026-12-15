// Génère public/robots.txt et public/sitemap.xml avant le build (script « prebuild »).
// L'URL du site vient de VITE_SITE_URL (variable d'environnement ou fichier .env*).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_SITE_URL = 'https://mjminiweatherapp.vercel.app';

function readEnvFile(name) {
  const file = resolve(root, name);
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .filter((l) => l.trim() && !l.trim().startsWith('#') && l.includes('='))
      .map((l) => {
        const i = l.indexOf('=');
        return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')];
      }),
  );
}

const fileEnv = { ...readEnvFile('.env'), ...readEnvFile('.env.production') };
const siteUrl = (process.env.VITE_SITE_URL || fileEnv.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');

if (!/^https?:\/\/[^\s]+$/.test(siteUrl)) {
  console.error(`VITE_SITE_URL invalide : ${siteUrl}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);

// Seule la page d'accueil est indexée : les autres pages dépendent d'un lieu choisi par l'utilisateur.
writeFileSync(
  resolve(root, 'public/robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /weather/\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
);
writeFileSync(
  resolve(root, 'public/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
);
console.log(`SEO : robots.txt et sitemap.xml générés pour ${siteUrl}`);
