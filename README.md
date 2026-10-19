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

- **Image de partage** : déposer `public/og-image.jpg` (1200×630), référencée dans `index.html` pour les aperçus LinkedIn/WhatsApp/Twitter.
- **Témoignages** : d'autres avis peuvent être ajoutés dans [testimonials.ts](src/data/testimonials.ts).
- **CSP** : `vercel.json` envoie `Content-Security-Policy-Report-Only` ; une fois vérifié en prod qu'aucune ressource légitime n'est bloquée, le renommer en `Content-Security-Policy`.
- **Détail cosmétique** : Figma contient la coquille « Mes points fort » ; le code garde « Mes points forts ».

## Notes

Design tokens (couleurs, fonts) synchronisés depuis Figma dans `src/index.css` (`@theme`). Tous les assets Figma utilisés sont dans `src/assets/figma/`.

Le numéro WhatsApp est défini une seule fois dans [contact.ts](src/data/contact.ts).
