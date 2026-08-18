# Animations d'entrée et micro-interactions (CSS + Motion)

## Contexte

Le portfolio est statique visuellement : les sections apparaissent d'un bloc, sans transition
d'entrée, et la nav a un point actif qui saute brutalement d'un lien à l'autre. Objectif : ajouter
des animations qui servent la lecture (cascade au scroll, transition fluide du point de nav,
remplissage de la timeline) sans décoration gratuite, en respectant `prefers-reduced-motion`.

Deux techniques, choisies selon le besoin :
- **CSS + IntersectionObserver** (déjà utilisé dans `Stats.tsx`) pour les apparitions simples au
  scroll — léger, zéro dépendance.
- **Motion** (`motion/react`, ex-Framer Motion) pour l'orchestration plus fine : cascade
  coordonnée de plusieurs éléments, transition de position d'un élément partagé (`layoutId`).

## Infrastructure partagée

- `src/hooks/useInView.ts` — extrait le pattern `IntersectionObserver` de `Stats.tsx` (se
  déclenche une fois, `disconnect()` ensuite) en hook réutilisable : `{ ref, isVisible }`.
  Utilisé par Projects, Strengths, Services, Testimonials, Experience.
- `src/index.css` — classes utilitaires `.reveal` / `.reveal.is-visible` (fondu + `translateY`)
  plutôt que des chaînes Tailwind arbitraires répétées ; stagger via `transitionDelay` inline par
  index. Bloc `@media (prefers-reduced-motion: reduce)` global (désactive durées d'animation/
  transition partout).
- Dépendance `motion` ajoutée via `npm install motion`, import `motion/react`.

## Tâche 1 — Hero (Motion)

`motion.div` avec `variants` (`hidden: {opacity:0, y:20}` → `visible: {opacity:1, y:0}`,
`duration: 0.4s`, `ease: "easeOut"`), parent avec `staggerChildren` (~0.1s), appliqué aux 3
groupes desktop (titre, wordmark, portrait+texte+réseaux) et au bloc mobile (titre, portrait,
texte, boutons). `useReducedMotion()` bascule sur des variants sans offset/durée. Le
`Typewriter` interne n'est pas touché.

## Tâche 2 — Scroll reveal (CSS + IntersectionObserver)

`useInView` + classes `.reveal`, stagger via délai croissant sur Projects (cartes) et Strengths
(cartes).

**Compromis technique** : les cartes de `Testimonials.tsx` ont déjà un `transform` inline
(`rotate` + `translateY`, effet éventail). Ajouter un second `transform` de reveal par carte
écraserait cet effet (l'inline style de reveal prendrait le pas sur la classe de rotation). Le
fondu+translateY est donc appliqué au **conteneur de section**, pas par carte individuelle.

Pour Services, léger stagger par ligne de service (pas de conflit de transform ici), cohérent
avec Projects/Strengths même si non explicitement demandé pour ce composant.

## Tâche 3 — Progression Experience (CSS)

Même `useInView`. `width` passe de `"0%"` à `"77%"` via `transition-[width]` (~1000-1200ms,
ease-out) au lieu d'être figée à `77%`.

## Tâche 4 — Nav ActiveDot (Motion)

`motion.span` avec `layoutId` **séparé** desktop/mobile (`nav-active-dot-desktop` /
`nav-active-dot-mobile`) — pas le même `layoutId` sur les deux, sinon un saut visuel apparaît à
l'ouverture du menu mobile (le dot desktop reste monté, juste caché en `display:none`).
`useReducedMotion()` force `transition={{duration:0}}` (positionnement instantané) si activé.

## Tâche 5 — Hover cards (Motion)

Sur Projects et Strengths, la carte devient `motion.div` avec `whileHover={{y:-4}}`, **enveloppée**
dans le `div` de reveal (IO) plutôt que sur le même nœud, pour éviter que Motion (transform inline)
et `.reveal` (transform CSS) ne se marchent dessus. Non gaté par `useReducedMotion` : interaction
volontaire au survol, hors périmètre de la règle reduced-motion (qui vise les animations d'entrée).

## Tests avant de terminer

- `npm run dev`, vérifier chaque section en scrollant naturellement
- Simuler `prefers-reduced-motion: reduce` (DevTools → Rendering) : tout doit s'afficher
  instantanément
- Vérifier que la pause au survol du marquee de compétences fonctionne toujours
- `npm run build` sans erreur TypeScript
