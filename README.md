# Portfolio — Hans Dossou

Portfolio UI/UX Designer, implémenté à partir du design Figma (`By-Hans`, frame **HOME PORTFOLIO HANS**).

Stack : Vite + React + TypeScript + Tailwind CSS v4.

## Démarrer

```bash
npm install
npm run dev
```

## Statut (dernière session de guidage Figma → code)

Sections revues et corrigées en comparant chaque node Figma au rendu réel (géométrie, typo, couleurs, contenu) :

- **Contact.tsx** : coordonnées réelles (email, téléphone, adresse), sous-texte, champ "Objet du message", illustration vagues, carte formulaire distincte du fond — conforme au node `608:597`.
- **Experience.tsx** / **experience.ts** : timeline avec points + ligne de progression, badges de durée, dates et descriptions réelles, ordre Maxmagic → Special Touch → KPS Groupe — conforme au node `608:569`. Le logo Special Touch est un PNG à fond blanc opaque (texte noir) : il a sa propre carte blanche (`onLightCard`) pour rester lisible sur fond sombre, contrairement aux 2 autres logos déjà blancs/transparents.
- **Footer.tsx** : simplifié au texte exact de la maquette (`626:693`), mois/année dynamiques : "Copyright © [Mois Année]. Conçu par Hans DOSSOU, développé par JARA Agency".
- **Testimonials.tsx** : ajout des étoiles (5/5, `StarRating`) qui manquaient sur la carte.

## À faire

- **[testimonials.ts](src/data/testimonials.ts)** : Figma ne contient en réalité qu'un seul vrai témoignage (Wally Delia), dupliqué 3× dans la maquette en effet de pile de cartes — ce n'est pas 3 avis différents. Hans a des témoignages supplémentaires à ajouter (nom, rôle, ville, texte) : à intégrer ici dès réception.
- **Bouton "Télécharger mon cv"** ([Hero.tsx](src/components/Hero.tsx), [Experience.tsx](src/components/Experience.tsx)) pointe vers `/cv-hans-dossou.pdf`, qui n'existe pas encore — déposer le CV dans `public/`.
- **Détail cosmétique** : le node Figma `509:378` contient un typo "Mes points fort" (sans s). Le code garde "Mes points forts" (grammaticalement correct) — à changer si Hans veut coller au texte exact de la maquette.
- **Footer / JARA Agency** : le logotype Figma utilise une police custom ("Tropi Land") pour "JARA Agency", absente du design system du projet — actuellement rendu en `font-display` (Chillax). À charger si Hans a le fichier de police.

## Notes

Design tokens (couleurs, fonts) synchronisés depuis Figma dans `src/index.css` (`@theme`). Tous les assets Figma utilisés sont dans `src/assets/figma/`.
