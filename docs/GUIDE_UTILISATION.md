# Guide d'utilisation

Ce guide décrit ce que l'on peut faire dans l'application, telle que livrée.

## Choisir un lieu

- Au premier lancement, la page d'accueil propose **Rechercher un lieu**, **Utiliser ma position** et quelques villes (Paris, Alger, Montréal, Dakar, London, New York).
- **Rechercher** : cliquez sur la loupe de l'en-tête ou tapez `Ctrl + K` (`⌘ + K` sur Mac). Saisissez au moins 2 caractères ; les résultats apparaissent après une courte pause. Les pays sont signalés par le badge « Pays » (ils sont placés au point que GeoNames leur attribue).
- **Utiliser ma position** : le navigateur demande l'autorisation d'accès à la position. L'application retrouve ensuite le nom du lieu (ville, région, pays) et l'affiche avec une petite icône de position ; si aucun nom n'est trouvé, elle reste « Ma position » avec ses coordonnées. La position n'est jamais écrite dans l'adresse de la page.
- **Carte « Lieu »** (page Aperçu, en bas) : nom, région, pays, coordonnées, altitude, fuseau horaire avec décalage UTC et heure locale du lieu affiché.
- **Favoris** : l'étoile près du nom du lieu l'ajoute ou le retire des favoris (12 au maximum). Les 6 dernières recherches sont gardées. Favoris et récents sont enregistrés dans votre navigateur uniquement.
- **Partager** : l'icône « lien » copie l'adresse de la page, qui contient le lieu (`?p=latitude,longitude&n=nom`). Elle n'est pas proposée pour « Ma position ».

## Les pages

| Page | Adresse | Contenu |
| --- | --- | --- |
| Aperçu | `/` | Météo actuelle, alertes, conseils, graphique 24 h, 24 prochaines heures, 7 jours, qualité de l'air, soleil, UV, détails |
| Aujourd'hui | `/weather/today` | Météo actuelle, alertes, heures restantes de la journée, graphique, soleil, UV, air, détails |
| Heure par heure | `/weather/hourly` | Choix du jour (7 jours) puis les 24 heures du jour, soleil et UV du jour choisi |
| 7 jours | `/weather/daily` | Une ligne par jour (min/max, probabilité et cumul de pluie, vent) ; un clic ouvre ce jour en heure par heure |

Toutes les heures sont celles **du lieu affiché**, pas celles de votre appareil.

**Graphique des 24 prochaines heures** : survolez-le (souris), glissez le doigt dessus (écran tactile) ou utilisez les flèches du clavier (`Début`/`Fin` pour les extrémités) pour lire la température, la probabilité de pluie et le vent de chaque heure. Au repos, c'est l'heure actuelle qui est affichée.

**Rangées défilantes** (heures, jours) : la barre de défilement est masquée ; un fondu et une petite flèche sur le bord indiquent qu'il y a une suite (cliquez-la pour avancer, ou faites glisser/défiler).

## Alertes et conseils

- **Pluie imminente** : affichée quand les prévisions par quart d'heure annoncent de la pluie dans l'heure qui vient alors qu'il ne pleut pas encore.
- Autres alertes calculées sur les 24 prochaines heures : orage possible (12 h), rafales ≥ 70 km/h, ressenti ≥ 35 °C, gel (≤ 0 °C), indice UV ≥ 8.
- Ces alertes sont **indicatives** : elles viennent des prévisions, pas d'un service de vigilance officiel. L'application n'envoie pas de notification : l'alerte n'apparaît que lorsque la page est ouverte.
- Les conseils (parapluie, vêtements, crème solaire, coupe-vent) suivent des seuils simples sur le ressenti, la pluie, l'UV et les rafales.

## Réglages (engrenage)

Langue (français par défaut, anglais), thème (système, clair, sombre — un bouton soleil/lune dans l'en-tête bascule aussi entre clair et sombre), température (°C/°F), vitesse du vent (km/h/mph), format de l'heure (24 h/12 h). Les choix sont conservés dans le navigateur.

## Hors-ligne et installation

Sur le site déployé en HTTPS, un service worker garde en cache l'application et les dernières réponses de l'API. Sans connexion, une bannière l'indique et la dernière météo consultée reste affichable (elle peut être ancienne). Le navigateur peut proposer d'installer l'application sur l'écran d'accueil.

## Messages d'erreur

| Message | Signification |
| --- | --- |
| « Trop de requêtes en peu de temps… » | Limite de notre API atteinte (60 requêtes/minute par adresse IP) : patientez une minute. |
| « Le service météo gratuit a atteint son quota… » | Open-Meteo limite le débit ; réessayez plus tard. Si une valeur en cache existe, elle est affichée avec un bandeau. |
| « Connexion impossible… » | Pas de réseau, ou l'API est injoignable (voir `ALLOWED_ORIGINS` et `VITE_API_URL` dans [CONFIGURATION.md](CONFIGURATION.md)). |
| « L'adresse de l'API n'est pas configurée… » | La variable `VITE_API_URL` manque lors du build du site. |

Bouton **Réessayer** disponible, sauf pour l'erreur de configuration.
