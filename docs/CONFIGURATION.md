# Configuration

## Frontend (`mini-weather-front`)

Variables lues **au moment du build** (préfixe `VITE_`). Elles sont visibles dans le code envoyé au navigateur : n'y mettez aucun secret.

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `VITE_API_URL` | Oui en production | Adresse du Worker, sans `/` final (ex. `https://mini-weather-api.mon-sous-domaine.workers.dev`). En développement : `http://localhost:8787` par défaut. |
| `VITE_SITE_URL` | Non | Adresse publique du site (canonical, Open Graph, JSON-LD, sitemap). Défaut : `https://mjminiweatherapp.vercel.app`. |

Pour un test local : `cp mini-weather-front/.env.example mini-weather-front/.env` puis modifiez les valeurs. Sur Vercel : *Settings → Environment Variables*, puis redéployez (une variable `VITE_` n'est prise en compte qu'à un nouveau build).

> L'ancienne variable `VITE_WEATHER_API_URL` n'existe plus : remplacez-la par `VITE_API_URL`.

## Backend (`mini-weather-back`)

| Nom | Type | Où | Rôle |
| --- | --- | --- | --- |
| `ALLOWED_ORIGINS` | Variable | `wrangler.jsonc` → `vars` | Origines autorisées à appeler l'API, séparées par des virgules. Un `/` final est ignoré. Le joker `*` est accepté dans le nom d'hôte (`https://mini-*.vercel.app`), sans traverser les points. |
| `OPEN_METEO_API_KEY` | **Secret** (facultatif) | `npx wrangler secret put OPEN_METEO_API_KEY` ; en local `.dev.vars` | Clé d'une offre Open-Meteo payante. Quand elle est présente, le Worker utilise les adresses `customer-api.open-meteo.com`, `customer-geocoding-api.open-meteo.com` et `customer-air-quality-api.open-meteo.com` avec `apikey`. Non vérifié avec un vrai compte. |
| `RATE_LIMITER` | Binding | `wrangler.jsonc` → `ratelimits` | Limite par IP : 60 requêtes / 60 s. Supprimez le bloc pour désactiver. |
| `FORECAST_API_URL`, `GEOCODING_API_URL`, `AIR_QUALITY_API_URL`, `REVERSE_API_URL` | Variables (tests) | — | Remplacent les adresses d'Open-Meteo. Utilisées par les tests ; inutiles en production. |

Valeur par défaut d'`ALLOWED_ORIGINS` dans le dépôt : `https://mjminiweatherapp.vercel.app`, `http://localhost:5173`, `http://localhost:4173`. **Si votre site a une autre adresse, modifiez-la puis redéployez le Worker**, sinon le navigateur bloquera les appels.

Pour vérifier : ouvrez `https://<votre-worker>/api/health` — `corsConfigured` doit valoir `true` ; avec l'en-tête `Origin` de votre site, `originAllowed` doit valoir `true`.

Ne commitez jamais `.dev.vars` ni `.env` (déjà exclus par `.gitignore`) ; seuls `.dev.vars.example` et `.env.example` sont versionnés.

## Remplacer les favicons provisoires

Les icônes livrées (un soleil derrière un nuage sur fond violet) sont **provisoires**. Fichiers à remplacer dans `mini-weather-front/public/`, en gardant les noms :

| Fichier | Taille |
| --- | --- |
| `favicon.svg` | vectoriel |
| `favicon.ico` | 16, 32 et 48 px |
| `favicon-16x16.png`, `favicon-32x32.png` | 16 et 32 px |
| `apple-touch-icon.png` | 180 × 180 |
| `icon-192.png`, `icon-512.png` | 192 et 512 px (déclarés dans `site.webmanifest`) |
| `og-image.png` | 1200 × 630 (image de partage) |

Mettez aussi à jour `theme_color` / `background_color` dans `site.webmanifest` et `<meta name="theme-color">` dans `index.html` si votre palette change. Le favicon (`favicon.svg`) est aussi affiché à côté du nom dans l'en-tête : en le remplaçant, le logo du site se met à jour.

## Thème et couleurs

Les couleurs sont des variables CSS dans `mini-weather-front/src/index.css` (`:root` pour le clair, `.dark` pour le sombre), au format shadcn/ui. Le thème est celui de « Clean Slate » de [tweakcn](https://tweakcn.com/) : blanc légèrement bleuté et accent indigo. Valeurs reconstituées à la main : pour obtenir le thème exact, ouvrez-le dans tweakcn, copiez le CSS généré et collez-le à la place des blocs `:root` et `.dark`. Le bouton soleil/lune de l'en-tête bascule entre clair et sombre ; le choix « Système » se règle dans les réglages.

## Fonds et icônes météo

`public/icons/` (icônes jour/nuit) et `public/background/` (fonds de la carte principale) sont associés aux codes météo dans `src/lib/weatherAssets.ts`. Les deux fonds les plus lourds (`sun`, `overcast-day`) ont été convertis en WebP.

## Langues

Les textes sont dans `src/lib/i18n.ts` (français et anglais). Un test vérifie que les deux langues ont exactement les mêmes clés et variables. La langue par défaut est le français.
