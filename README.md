# MiniWeatherApp

Application web de météo : conditions actuelles, prévisions heure par heure et sur 7 jours, qualité de l'air et alertes de pluie imminente, pour n'importe quelle ville du monde. Interface en français (par défaut) et en anglais.

- **Frontend** : React + Vite, déployé sur Vercel (`mini-weather-front/`).
- **Backend** : Cloudflare Worker qui sert d'intermédiaire et de cache devant [Open-Meteo](https://open-meteo.com/) (`mini-weather-back/`).
- **Types partagés** : `shared/api.ts`.

> Les favicons et l'image de partage (`og-image.png`) fournis sont **provisoires** : voir [docs/CONFIGURATION.md](docs/CONFIGURATION.md#remplacer-les-favicons-provisoires).

## Fonctionnalités

- Recherche de lieux (villes, régions, pays) avec saisie différée, raccourci `Ctrl/⌘ + K`, noms localisés (« Algérie », « Alger »).
- Géolocalisation de l'appareil (« Utiliser ma position »), favoris et recherches récentes.
- Météo actuelle, graphique 24 h interactif (SVG : survol, toucher, clavier), prévisions horaires et sur 7 jours, détails (vent, pression, visibilité…).
- Soleil (lever, coucher, durée du jour), indice UV, qualité de l'air (indice européen).
- Alertes indicatives dont **pluie imminente** (dans l'heure) et conseils du jour.
- Unités °C/°F, km/h/mph, format 12 h/24 h ; thème clair/sombre/système ; français/anglais.
- Liens partageables (`?p=lat,lon&n=nom`), application installable (PWA) et lecture hors-ligne de la dernière météo consultée.
- Cache serveur avec reprise sur la dernière valeur connue quand Open-Meteo est indisponible ou limite le débit.

## Technologies

| Partie | Outils |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 4, TanStack Query, Zustand, React Router, Vitest |
| Backend | Cloudflare Workers (sans framework), TypeScript, Wrangler, Vitest |
| Données | Open-Meteo (prévisions, géocodage, qualité de l'air) |

## Prérequis

- [Node.js](https://nodejs.org/) 22 (LTS) et npm 10 ou plus récent.
- Pour déployer : un compte Cloudflare (gratuit) et un compte Vercel — voir [docs/GUIDE_CLOUDFLARE.md](docs/GUIDE_CLOUDFLARE.md).

## Installation

```bash
git clone https://github.com/MJoel-Neel/mini_weather_app.git
cd mini_weather_app

cd mini-weather-back && npm install && cd ..
cd mini-weather-front && npm install && cd ..
```

## Configuration

Aucun secret n'est requis pour démarrer en local.

```bash
# Frontend (facultatif en local : l'API locale http://localhost:8787 est utilisée par défaut)
cp mini-weather-front/.env.example mini-weather-front/.env

# Backend (facultatif : uniquement pour une clé Open-Meteo payante)
cp mini-weather-back/.dev.vars.example mini-weather-back/.dev.vars
```

Toutes les variables sont décrites dans [docs/CONFIGURATION.md](docs/CONFIGURATION.md).

## Lancer en développement

Dans deux terminaux :

```bash
cd mini-weather-back  && npm run dev   # API sur http://localhost:8787
cd mini-weather-front && npm run dev   # site sur http://localhost:5173
```

> Le développement local appelle les vrais services Open-Meteo : une connexion Internet est nécessaire.

## Commandes

| Dossier | Commande | Rôle |
| --- | --- | --- |
| `mini-weather-back` | `npm run dev` | Worker en local (Wrangler) |
| | `npm run typecheck` | Vérification des types |
| | `npm test` | Tests unitaires et d'API (Vitest) |
| | `npm run build` | Compilation à blanc (`wrangler deploy --dry-run`) |
| | `npm run deploy` | Déploiement sur Cloudflare |
| `mini-weather-front` | `npm run dev` | Serveur de développement Vite |
| | `npm run lint` | ESLint |
| | `npm test` | Tests unitaires (Vitest) |
| | `npm run build` | Types + génération `robots.txt`/`sitemap.xml` + build de production (`dist/`) |
| | `npm run preview` | Prévisualiser le build |

## Déploiement

1. **API** sur Cloudflare Workers, puis 2. **site** sur Vercel : suivre pas à pas [docs/GUIDE_CLOUDFLARE.md](docs/GUIDE_CLOUDFLARE.md).
   Le site a besoin de la variable `VITE_API_URL` (adresse du Worker), et le Worker de `ALLOWED_ORIGINS` (adresse du site).

## Documentation

- [Guide d'utilisation](docs/GUIDE_UTILISATION.md)
- [Description du projet](docs/DESCRIPTION_PROJET.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Configuration](docs/CONFIGURATION.md)
- [Guide Cloudflare et déploiement](docs/GUIDE_CLOUDFLARE.md)

## Données et licences

Données météo : [Open-Meteo.com](https://open-meteo.com/) ; noms de lieux d'une position GPS : © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright) (Nominatim). Open-Meteo est sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (attribution affichée dans le pied de page). L'offre gratuite d'Open-Meteo est réservée à un usage non commercial.
