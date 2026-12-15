# Guide : compte Cloudflare, déploiement de l'API et du site

Ce guide part de zéro. L'offre **gratuite** de Cloudflare Workers suffit pour ce projet ; consultez la page de tarification de Cloudflare pour connaître les quotas à jour (ils peuvent changer).

## 1. Créer le compte Cloudflare

1. Allez sur <https://dash.cloudflare.com/sign-up>.
2. Saisissez votre e-mail et un mot de passe, puis validez.
3. Cliquez sur le lien du message de confirmation reçu par e-mail.
4. Aucun nom de domaine n'est nécessaire : ignorez toute proposition d'« ajouter un site ».

## 2. Se connecter depuis votre ordinateur

```bash
cd mini-weather-back
npm install
npx wrangler login
```

Une page s'ouvre dans le navigateur : cliquez sur **Allow** (autoriser). Le terminal confirme la connexion. Vérifiez avec `npx wrangler whoami`.

## 3. Déclarer l'adresse de votre site

Ouvrez `mini-weather-back/wrangler.jsonc` et vérifiez `ALLOWED_ORIGINS` : l'adresse de votre site (Vercel) doit y figurer, sans `/` final. Si votre site n'est pas encore en ligne, gardez la valeur par défaut et revenez à l'étape 6.

## 4. Déployer l'API

```bash
npm test          # facultatif mais recommandé
npm run deploy
```

- Au premier déploiement, Wrangler peut demander de choisir un **sous-domaine `workers.dev`** pour votre compte : choisissez un nom (lettres, chiffres, tirets).
- La fin de la commande affiche l'adresse de l'API : `https://mini-weather-api.<votre-sous-domaine>.workers.dev`. **Copiez-la.**
- Si Wrangler signale que le binding de limitation de débit (`ratelimits`) n'est pas disponible pour votre compte ou votre version, supprimez le bloc `ratelimits` de `wrangler.jsonc` et redéployez : l'API fonctionne sans.

Test : ouvrez `https://<adresse-de-l-api>/api/health` dans le navigateur. Vous devez voir `{"success":true,"status":"ok",…}`. Puis `https://<adresse-de-l-api>/api/geocode?q=Alger&lang=fr` doit renvoyer une liste de lieux.

## 5. Déployer le site sur Vercel

1. Dans Vercel, importez le dépôt GitHub (*Add New → Project*).
2. **Root Directory** : `mini-weather-front`. Laissez activée l'option **« Include source files outside of the Root Directory in the Build Step »** (le site importe `../shared/api.ts`).
3. Framework : Vite (détecté) ; commande de build `npm run build`, dossier de sortie `dist`.
4. *Environment Variables* :
   - `VITE_API_URL` = l'adresse du Worker copiée à l'étape 4 (sans `/` final) ;
   - `VITE_SITE_URL` = l'adresse publique du site (facultatif).
5. Lancez le déploiement. Notez l'adresse du site (ex. `https://mjminiweatherapp.vercel.app`).

## 6. Autoriser le site auprès de l'API

Si l'adresse du site diffère de celle déjà présente dans `ALLOWED_ORIGINS` :

1. Modifiez `ALLOWED_ORIGINS` dans `mini-weather-back/wrangler.jsonc` (ajoutez l'adresse exacte, séparée par une virgule).
2. Redéployez : `npm run deploy`.
3. Vérifiez : `https://<api>/api/health` avec l'origine du site doit donner `originAllowed: true` (depuis la console du navigateur sur votre site : `fetch('<api>/api/health').then(r => r.json()).then(console.log)`).

Pour les adresses de prévisualisation de Vercel, vous pouvez utiliser un joker dans l'hôte, par exemple `https://mini-weather-*.vercel.app` (à adapter au nom réel de votre projet).

## 7. Clé Open-Meteo payante (facultatif)

Uniquement si vous avez un abonnement Open-Meteo :

```bash
cd mini-weather-back
npx wrangler secret put OPEN_METEO_API_KEY   # collez la clé quand on vous la demande
```

Le secret est stocké chez Cloudflare, jamais dans le dépôt. Cette fonction n'a pas pu être testée avec une vraie clé.

## 8. Domaine personnalisé (facultatif, recommandé pour le cache)

Le Cache API de Cloudflare n'est garanti que sur un domaine personnalisé. Si vous possédez un domaine géré par Cloudflare, ajoutez-le au Worker (*Workers & Pages → mini-weather-api → Settings → Domains & Routes*), puis mettez à jour `VITE_API_URL` sur Vercel et redéployez le site. Sans domaine, l'application fonctionne : le cache en mémoire et la reprise sur dernière valeur restent actifs.

## Dépannage

| Symptôme | Cause probable | Action |
| --- | --- | --- |
| « Connexion impossible » dans le site, erreur CORS dans la console | `ALLOWED_ORIGINS` ne contient pas l'adresse exacte du site | Étape 6 |
| « L'adresse de l'API n'est pas configurée » | `VITE_API_URL` absente au build | Ajouter la variable sur Vercel et **redéployer** |
| « Le service météo gratuit a atteint son quota » | Quota Open-Meteo atteint | Attendre ; le cache du Worker réduit le risque ; envisager l'étape 7 |
| `wrangler login` n'ouvre pas de navigateur | Environnement sans interface | Copier l'adresse affichée dans un navigateur ou utiliser un jeton d'API (`CLOUDFLARE_API_TOKEN`) |
| Voir les journaux de l'API | — | `npx wrangler tail` |
