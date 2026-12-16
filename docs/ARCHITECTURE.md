# Architecture

```
Navigateur ──▶ Vercel (site statique React)
     │
     └──▶ Cloudflare Worker  /api/*  ──▶ Open-Meteo (forecast, geocoding, air-quality)
                │
                └─ cache : mémoire de l'instance + Cache API (+ reprise « stale »)
```

## Arborescence

```
mini-weather-back/   Worker (src/, tests/, wrangler.jsonc)
mini-weather-front/  Site (src/, tests/, public/, scripts/, vercel.json)
shared/api.ts        Types partagés
docs/                Documentation
.github/workflows/   Intégration continue
```

## API (Worker)

Toutes les routes répondent en JSON. Succès : `{ success: true, data, fetchedAt, stale }`. Erreur : `{ success: false, error: { code, message } }`.

| Route | Paramètres | Cache serveur (frais / reprise) | Cache navigateur |
| --- | --- | --- | --- |
| `GET /api/weather` | `lat`, `lon` (−90..90 / −180..180, arrondis à 2 décimales) | 10 min / 6 h | 60 s |
| `GET /api/air-quality` | `lat`, `lon` | 30 min / 6 h | 300 s |
| `GET /api/geocode` | `q` (2 à 100 caractères), `lang` (2 lettres, défaut `en`), `count` (1 à 10, défaut 8) | 24 h / 7 j | 3600 s |
| `GET /api/reverse` | `lat`, `lon`, `lang` (nom du lieu pour des coordonnées, via Nominatim) | 7 j / 30 j | 24 h |
| `GET /api/health` | — | aucun | aucun |

Codes d'erreur : `bad_request` (400), `not_found` (404, aussi quand aucun lieu n'est connu pour des coordonnées), `method_not_allowed` (405), `rate_limited` (429, notre limite), `upstream_rate_limited` (429, quota Open-Meteo, `Retry-After: 60`), `upstream_unavailable` (502), `upstream_timeout` (504, délai de 8 s), `internal` (500).

Fichiers de `mini-weather-back/src/` :

| Fichier | Rôle |
| --- | --- |
| `index.ts` | Routage, CORS, limitation de débit, journaux JSON, erreurs |
| `handlers.ts` | Une fonction par route avec sa politique de cache |
| `upstream.ts` | Appels Open-Meteo et Nominatim (géocodage inverse), délai d'attente, contrôle de la forme des réponses, conversion en `Place` |
| `cache.ts` | Cache en trois couches (voir ci-dessous) |
| `cors.ts` | Analyse de `ALLOWED_ORIGINS`, jokers sur l'hôte |
| `validate.ts` | Validation des paramètres |
| `errors.ts`, `types.ts` | Erreur HTTP typée, type `Env` |

### Cache

1. **Mémoire de l'instance** (300 entrées maximum).
2. **Cache API de Cloudflare** (au mieux : garanti seulement sur un domaine personnalisé).
3. **Reprise** : si Open-Meteo échoue, la dernière valeur encore dans sa fenêtre de reprise est servie avec `stale: true`.

Les appels simultanés pour la même clé sont fusionnés en un seul appel amont. Un échec n'est jamais mis en cache.

### CORS

Seules les origines listées dans `ALLOWED_ORIGINS` reçoivent `Access-Control-Allow-Origin`. Une origine non listée ne provoque **pas** d'erreur 500 : la réponse part sans en-tête CORS et le navigateur la bloque. `/api/health` indique `corsConfigured` et `originAllowed` pour diagnostiquer.

### Limitation de débit

Si le binding `RATE_LIMITER` existe (il est déclaré dans `wrangler.jsonc`), chaque adresse IP est limitée à 60 requêtes par 60 s, par site Cloudflare, de manière approximative.

## Frontend

Dans `mini-weather-front/src/` :

| Dossier | Contenu |
| --- | --- |
| `api/` | `client.ts` (appels, `ApiError`), `queries.ts` (clés TanStack Query), `queryClient.ts` (pas de nouvelle tentative sur 4xx/429) |
| `store/` | `useAppStore` (lieu, favoris, récents, préférences ; persistance `mini-weather-app-storage` version 2 avec migration de l'ancienne ville texte), `useUiStore` (ouverture des fenêtres, non persisté) |
| `lib/` | Fonctions pures testées : `time`, `units`, `alerts`, `advice`, `aqi`, `sun`, `chart`, `place`, `i18n`, `weatherAssets` |
| `hooks/` | Contexte météo, heure locale du lieu, thème, géolocalisation, métadonnées de page, synchronisation lieu ↔ URL |
| `components/` | `layout/` (en-tête, pied, coque), `search/`, `settings/`, `weather/` (cartes, dont `SectionCard`, graphique interactif), `ui/` (primitives : bouton, fenêtre `<dialog>`, `ScrollRow` à fondus et flèche de défilement) |
| `pages/` | Aperçu, Aujourd'hui, Heure par heure, 7 jours, 404 (chargées à la demande) |

Points de conception :

- **Heure du lieu** : Open-Meteo renvoie des dates locales sans fuseau (`timezone=auto`). « Maintenant » est calculé avec `Intl.DateTimeFormat` dans le fuseau du lieu (`lib/time.ts`), jamais avec l'heure de l'appareil.
- **Un seul chargement** : `WeatherGate` charge les prévisions et fournit le contexte à toutes les pages ; le squelette n'apparaît qu'au premier chargement.
- **Unités** : les données restent métriques ; la conversion se fait à l'affichage.
- **Lieu dans l'URL** : `?p=lat,lon&n=…` (jamais la position GPS).
- **Accessibilité** : liens et boutons natifs, fenêtres `<dialog>` natives, textes alternatifs sur les icônes météo, lien d'évitement, navigation basse sur mobile.

## SEO et PWA

- `index.html` : titre, description, canonical, Open Graph, Twitter Card, JSON-LD `WebApplication`, manifeste, favicons. `%VITE_SITE_URL%` est remplacé au build (défaut `https://mjminiweatherapp.vercel.app`).
- `scripts/generate-seo.mjs` (exécuté avant le build) écrit `public/robots.txt` (interdit `/weather/`) et `public/sitemap.xml` (page d'accueil seulement, les autres pages dépendant d'un lieu).
- Chaque page met à jour titre, description et Open Graph ; la page 404 est en `noindex`.
- `public/sw.js` : pages en « réseau d'abord » avec repli sur l'accueil, fichiers statiques « cache d'abord », API « réseau d'abord » avec repli sur le cache. Enregistré uniquement en production.
- `vercel.json` : réécriture vers `index.html` (routes côté client), en-têtes de sécurité, cache long des fichiers `assets/`.

## Vérifications effectuées lors de la livraison

Voir le rapport de livraison. Résumé : typage, lint, tests unitaires des deux paquets, build, `wrangler deploy --dry-run`, exécution du Worker dans l'environnement local de Wrangler avec de faux services amont, parcours complet du site dans Chromium avec une API simulée (recherche, pages, réglages, erreur 429, 404, hors-ligne, mobile). **Non vérifié** : appels réels à Open-Meteo et à Cloudflare (réseau non autorisé dans l'environnement de développement), déploiement réel sur Cloudflare et Vercel.
