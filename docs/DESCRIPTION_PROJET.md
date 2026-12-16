# Description du projet

## Objet

MiniWeatherApp est une application web de consultation météo. Elle affiche pour un lieu choisi les conditions actuelles, les prévisions horaires et sur 7 jours, la qualité de l'air et des alertes indicatives, en français ou en anglais.

## Composition

| Élément | Dossier | Rôle |
| --- | --- | --- |
| Site | `mini-weather-front/` | Interface React servie comme site statique (Vercel). |
| API | `mini-weather-back/` | Cloudflare Worker : valide les requêtes, interroge Open-Meteo, met en cache, renvoie un JSON homogène. |
| Contrat | `shared/api.ts` | Types TypeScript des réponses, utilisés des deux côtés (aucun code exécuté). |

## Pourquoi un Worker devant Open-Meteo

L'offre gratuite d'Open-Meteo limite le nombre d'appels **par adresse IP**. Depuis un hébergeur mutualisé, de nombreux projets partagent la même adresse et atteignent vite le quota (erreur HTTP 429). Le Worker :

- regroupe les appels identiques (coordonnées arrondies à 2 décimales ≈ 1 km, requêtes simultanées fusionnées) ;
- garde les réponses en cache (10 min pour la météo, 30 min pour l'air, 24 h pour le géocodage) ;
- si Open-Meteo échoue ou limite le débit, sert la dernière valeur connue (jusqu'à 6 h pour la météo et l'air, 7 jours pour le géocodage) en la marquant `stale` ;
- ne renvoie jamais les messages internes du fournisseur au navigateur.

## Données

- Prévisions, géocodage, qualité de l'air : [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, usage non commercial pour l'offre gratuite).
- **Position GPS** : Open-Meteo ne fait pas de géocodage inverse. Pour afficher le nom de la ville, de la région et du pays d'une position GPS, le Worker interroge [Nominatim](https://nominatim.openstreetmap.org/) (OpenStreetMap, données © contributeurs OpenStreetMap, licence ODbL) avec un User-Agent identifiant et un cache de 7 jours ; les coordonnées (arrondies à 2 décimales) sont donc transmises à ce service. Sans résultat (océan, désert…), la position reste « Ma position ».
- Les lieux recherchés viennent du géocodage Open-Meteo (GeoNames). Les noms sont demandés dans la langue de l'interface, ce qui corrige l'ancien affichage « ⵍⵣⵣⴰⵢⴻⵔ الجزائر » pour l'Algérie.
- Aucune donnée personnelle n'est envoyée à un serveur du projet : favoris, récents et préférences restent dans le `localStorage` du navigateur. Les coordonnées du lieu choisi sont transmises au Worker pour obtenir la météo ; le Worker journalise la route et le statut, pas l'adresse IP.

## Limites connues

- Les **pays** sont des points GeoNames : la météo affichée est celle de ce point, pas une moyenne du pays.
- Le nom d'une position GPS dépend de Nominatim, non vérifié en réel pendant le développement ; en cas d'échec ou de lieu inconnu, « Ma position » et les coordonnées sont affichées.
- Les alertes sont calculées à partir des prévisions ; elles ne remplacent pas les vigilances officielles et ne déclenchent aucune notification.
- Le cache de l'API Cloudflare n'est garanti que sur un domaine personnalisé ; sur `*.workers.dev` le Worker s'appuie sur la mémoire de l'instance (voir [ARCHITECTURE.md](ARCHITECTURE.md)).
- La limitation de débit de Cloudflare est appliquée par site de Cloudflare et n'est pas strictement exacte.
- La clé Open-Meteo payante (`OPEN_METEO_API_KEY`) et la variable `minutely_15` (pluie imminente) n'ont pas pu être vérifiées contre le service réel pendant le développement (voir la section « Vérifications » d'[ARCHITECTURE.md](ARCHITECTURE.md)).
- Favicons et image de partage : **provisoires**.
