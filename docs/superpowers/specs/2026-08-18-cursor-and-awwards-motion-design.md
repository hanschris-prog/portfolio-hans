# Curseur personnalisé + touches de motion supplémentaires

## Contexte

Suite aux animations d'entrée/hover déjà en place ([2026-08-18-scroll-and-motion-animations-design.md](2026-08-18-scroll-and-motion-animations-design.md)),
le site gagne un curseur personnalisé qui suit la souris, plus quelques touches de motion
inspirées des sites primés (Awwards) : boutons magnétiques, reveal des titres de section,
léger parallax du portrait du Hero.

## Curseur personnalisé

Nouveau composant `src/components/CustomCursor.tsx`, monté une fois dans `App.tsx` (avant ou
après `<Footer />`, en dehors du flux normal — position fixe, `pointer-events: none`).

- Deux éléments suivant la souris : un point (suit exactement la position, pas de lag) + un
  anneau plus grand (suit avec un léger retard élastique via `useSpring` de Motion — l'effet de
  traînée). Taille et comportement **uniformes partout** : pas de grossissement au survol
  (décision utilisateur explicite).
- **Desktop uniquement** : désactivé sur tactile via une media query `(pointer: coarse)` — pas de
  vrai curseur sur mobile/tablette, écouter `mousemove` n'y servirait à rien.
- **`prefers-reduced-motion`** : si activé, le curseur custom ne se monte pas du tout — le
  curseur natif du navigateur reste seul. Un élément qui suit en permanence la souris est
  exactement le genre de mouvement que cette préférence vise à supprimer.
- Le curseur natif (`cursor: none` sur `body`) n'est masqué que lorsque le curseur custom est
  effectivement actif (desktop + pas de reduced-motion) — géré en JS (classe ajoutée sur
  `<body>` seulement une fois le hook confirmé actif), pas en CSS pur, pour ne jamais perdre le
  curseur si le composant ne se monte pas.

## Boutons magnétiques

`GlowButton` (le composant est utilisé pour tous les CTA du site) suit légèrement la souris
quand le pointeur est à proximité — translation de quelques pixels vers le curseur via
`useSpring`, retour au centre (0,0) à la sortie. Implémenté avec `onMouseMove`/`onMouseLeave` sur
le bouton, calcul de l'offset relatif au centre du bouton, appliqué via un `motion.span`
wrapper interne (pour ne pas perturber le `<a>`/`<button>` sémantique existant).
Désactivé sur tactile (pas de `mousemove` pertinent) et sous `prefers-reduced-motion`.

## Reveal des titres de section

Les `<h2>` de section (Services, Strengths, Testimonials, Projects) passent par le même
`useInView` + classes `.reveal` déjà utilisées pour les cartes en dessous, au lieu de rester
statiques pendant que le contenu en dessous anime.

## Parallax du portrait Hero (desktop)

Le portrait du Hero (desktop, couche absolue) se déplace légèrement en `translateY` en fonction
du scroll (via `useScroll` + `useTransform` de Motion), pour donner un peu de profondeur à
l'entrée de page. Léger, quelques dizaines de pixels de course maximum. Désactivé sous
`prefers-reduced-motion`.

## Hors périmètre (décision explicite)

Pas de librairie de smooth-scroll (type Lenis) : toucherait au scroll-snap déjà utilisé par les
carrousels mobiles de Projects et Testimonials, risque de régression pour un gain cosmétique.
Pas d'états de survol différenciés sur le curseur (grossissement, texte contextuel) — décision
utilisateur explicite, comportement uniforme partout.

## Tests avant de terminer

- `npm run dev`, vérifier le curseur en desktop (souris), vérifier qu'il est bien absent sur
  mobile/tablette (resize ou device toolbar)
- Simuler `prefers-reduced-motion: reduce` : curseur custom absent, boutons non magnétiques,
  pas de parallax, mais reveals toujours instantanés (comportement déjà en place)
- Vérifier que le curseur ne casse pas les interactions existantes (clic sur boutons/liens,
  survol des cartes projet, filtre de projets, menu mobile)
- `npm run build` sans erreur TypeScript
