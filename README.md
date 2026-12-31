# Portfolio — Hans Dossou

Portfolio UI/UX Designer, implémenté à partir du design Figma (`By-Hans`, frame **HOME PORTFOLIO HANS**).

Stack : Vite + React + TypeScript + Tailwind CSS v4.

## Démarrer

```bash
npm install
npm run dev
```

## Espace d'administration

Dans `backend/` (Django). Il gère projets, expériences, services, témoignages, points forts, compétences, chiffres clés, coordonnées et CV. Le site lit ce contenu via `/api/content` ; si l'API ne répond pas, il affiche le contenu intégré de `src/data/`.

### Galerie

La page `/galerie.html` montre les œuvres ajoutées dans l'admin (rubrique « Galerie » : titre, catégorie, image, « à la une », ordre). Tant qu'il n'y en a aucune, elle affiche les projets du portfolio. Après une mise à jour qui ajoute une migration, lancer `migrate` contre la base en ligne.

En local, depuis `backend/` :

```powershell
uv venv .venv
uv pip install -r requirements.txt --python .venv
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py importer_contenu
.venv\Scripts\python manage.py createsuperuser
.venv\Scripts\python manage.py activer_2fa VOTRE_NOM
.venv\Scripts\python manage.py runserver 8000
```

L'admin est alors sur `http://localhost:8000/gestion-locale/` (mot de passe, puis code du téléphone). Tests : `manage.py test portfolio` et `npm test`.

### Mise en ligne

1. Créer une base Postgres (Vercel → Storage → Neon).
2. Dans Vercel → Settings → Environment Variables, ajouter `DATABASE_URL`, `DJANGO_SECRET_KEY` (32 caractères aléatoires ou plus) et `ADMIN_PATH` (20 caractères aléatoires ou plus : l'adresse secrète de l'admin). **Jamais dans le dépôt, qui est public.**
3. Avec ces trois variables définies localement (sans `DJANGO_DEBUG`), lancer `migrate`, `importer_contenu`, `createsuperuser` et `activer_2fa` contre la base en ligne.
4. Vérifier sur un déploiement de prévisualisation avant de fusionner dans `main`.

Protections : adresse secrète, code à usage unique obligatoire, blocage d'une heure après 5 mots de passe ratés, sessions de 2 heures, fichiers envoyés vérifiés et réencodés.

## Statut

Sections implémentées et vérifiées contre la maquette Figma : Hero, Stats, Projets, Points forts, Expérience, Services, Témoignages (2 avis), Contact (web3forms + hCaptcha) et Footer. Le CV est servi depuis `public/cv-hans-dossou.pdf`.

## À faire

- **Projet graphique** : aucun projet de catégorie « Conception graphique » pour l'instant (le filtre est masqué tant qu'il n'y en a pas, il réapparaît dès qu'un projet est ajouté dans l'administration).
- **CV** : `public/cv-hans-dossou.pdf` pèse 2,2 Mo — le réexporter compressé (objectif < 500 Ko).
- **Témoignages** : d'autres avis peuvent être ajoutés dans l'administration.
- **Détail cosmétique** : Figma contient la coquille « Mes points fort » ; le code garde « Mes points forts ».

## Notes

La CSP (`vercel.json`) est appliquée : tout nouveau service externe (script, police, API, iframe) doit y être ajouté, sinon le navigateur le bloque. En cas de souci, repasser l'en-tête en `Content-Security-Policy-Report-Only` le temps de corriger.

Le domaine canonique est `https://www.mrhansdossou.online/` (utilisé dans `index.html`, `public/robots.txt` et `public/sitemap.xml`).

Design tokens (couleurs, fonts) synchronisés depuis Figma dans `src/index.css` (`@theme`). Tous les assets Figma utilisés sont dans `src/assets/figma/`.

Le numéro WhatsApp se modifie dans l'administration (valeur de secours dans [contact.ts](src/data/contact.ts)).
