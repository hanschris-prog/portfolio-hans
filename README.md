# Portfolio — Hans Dossou

Portfolio UI/UX Designer, implémenté à partir du design Figma (`By-Hans`, frame **HOME PORTFOLIO HANS**).

Stack : Vite + React + TypeScript + Tailwind CSS v4.

## Démarrer

```bash
npm install
npm run dev
```

## Statut

Sections implémentées et vérifiées contre la maquette Figma : Hero, Stats, Projets, Points forts, Expérience, Services, Témoignages (2 avis), Contact (web3forms + hCaptcha) et Footer. Le CV est servi depuis `public/cv-hans-dossou.pdf`.

## À faire

- **Projet graphique** : aucun projet de catégorie « Conception graphique » pour l'instant (le filtre est masqué tant qu'il n'y en a pas, il réapparaît dès qu'un projet est ajouté dans [projects.ts](src/data/projects.ts)).
- **CV** : `public/cv-hans-dossou.pdf` pèse 2,2 Mo — le réexporter compressé (objectif < 500 Ko).
- **Témoignages** : d'autres avis peuvent être ajoutés dans [testimonials.ts](src/data/testimonials.ts).
- **Détail cosmétique** : Figma contient la coquille « Mes points fort » ; le code garde « Mes points forts ».

## Notes

La CSP (`vercel.json`) est appliquée : tout nouveau service externe (script, police, API, iframe) doit y être ajouté, sinon le navigateur le bloque. En cas de souci, repasser l'en-tête en `Content-Security-Policy-Report-Only` le temps de corriger.

Le domaine canonique est `https://www.mrhansdossou.online/` (utilisé dans `index.html`, `public/robots.txt` et `public/sitemap.xml`).

Design tokens (couleurs, fonts) synchronisés depuis Figma dans `src/index.css` (`@theme`). Tous les assets Figma utilisés sont dans `src/assets/figma/`.

Le numéro WhatsApp est défini une seule fois dans [contact.ts](src/data/contact.ts).
