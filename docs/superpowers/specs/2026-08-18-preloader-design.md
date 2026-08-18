# Preloader (nom en cascade + compteur)

## Contexte

Pattern courant sur les sites vitrine primés (Awwards) : un écran de chargement plein écran
avant que le site ne se révèle, avec le nom de la personne qui apparaît progressivement et un
compteur de pourcentage. Implémentation originale pour ce portfolio (pas une reproduction d'un
site existant) : le nom "HANS DOSSOU" apparaît lettre par lettre en cascade pendant qu'un
compteur défile de 0 à 100%.

## Composant

`src/components/Preloader.tsx`, monté dans `App.tsx` avant tout le reste (Navbar, Hero, etc.) —
overlay `fixed inset-0`, fond `bg-primary-900`, `z-index` au-dessus de tout (y compris
`CustomCursor`).

- **Nom en cascade** : "HANS DOSSOU" (ou "HANS.D", à trancher au moment du code selon ce qui
  rend le mieux) rendu lettre par lettre, chaque lettre un `motion.span` avec
  `staggerChildren` (même principe que la cascade déjà utilisée ailleurs sur le site).
- **Compteur 0→100%** : même principe que `useCountUp` de `Stats.tsx` (interpolation
  `requestAnimationFrame`, easing ease-out), affiché à côté ou en dessous du nom.
- Durée totale ~1.8-2s, puis fondu + léger scale de sortie de l'overlay, démontage.
- Scroll verrouillé (`overflow: hidden` sur `<body>`) tant que le preloader est monté.
- **Rejoué à chaque chargement complet** de la page (pas de mémorisation en session), confirmé
  par l'utilisateur.

## Séquencement avec le Hero

Le Hero anime aujourd'hui son entrée (`animate="visible"`) dès son montage. Avec le preloader
par-dessus pendant ~2s, cette animation serait déjà terminée (invisible) une fois l'overlay levé.
`App.tsx` garde un état `isLoaded` (passé à `false` tant que le preloader n'a pas fini, `true`
une fois qu'il a fini) ; `Hero` reçoit cet état et anime `animate={isLoaded ? "visible" :
"hidden"}` au lieu de toujours `"visible"`, pour enchaîner les deux au lieu de les chevaucher.

## `prefers-reduced-motion`

Le preloader ne se monte pas du tout — le site s'affiche directement, `isLoaded` vaut `true`
d'emblée, le Hero anime immédiatement comme avant l'ajout du preloader.

## Tests avant de terminer

- `npm run dev`, vérifier le déroulé complet (cascade du nom, compteur, fondu de sortie, puis
  cascade du Hero qui s'enchaîne)
- Vérifier que le scroll est bien bloqué pendant le preloader
- Simuler `prefers-reduced-motion: reduce` : pas de preloader, site direct
- `npm run build` sans erreur TypeScript
