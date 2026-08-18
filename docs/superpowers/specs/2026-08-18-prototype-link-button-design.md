# Bouton "ouvrir le prototype" sur la carte projet

## Contexte

Le projet Nonvi Voyage a un prototype Figma navigable
(https://www.figma.com/proto/OuzMbW9Sl9VGwQyGg5LfU4/Nonvi-voyage?node-id=5-112&starting-point-node-id=5%3A112&scaling=scale-down-width&content-scaling=fixed).
On veut permettre à un visiteur de l'ouvrir dans un nouvel onglet
directement depuis la carte du projet, sans dépendre du survol (qui
n'existe pas au toucher sur mobile) ni bloquer le futur ajout du même
bouton sur d'autres projets.

## Données

`src/data/projects.ts` : le type `Project` gagne un champ optionnel

```ts
export type Project = {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  thumbnail: string;
  prototypeUrl?: string;
};
```

Les 4 projets (Nonvi Voyage, Afrika Talents, Agora, Grand Public) ont
maintenant une valeur pour `prototypeUrl` — le champ reste optionnel
pour un futur projet sans prototype public.

## UI

`src/components/Projects.tsx`, dans `ProjectCard` : si
`project.prototypeUrl` est défini, on rend un bouton-lien **à
l'intérieur** du panneau d'overlay (pas un frère indépendant), pour
hériter de la même opacité que le titre/sous-titre/badge : révélé
uniquement au survol à partir de `sm` (`sm:opacity-0
sm:group-hover:opacity-100`, comme le reste de l'overlay), visible en
permanence sur mobile puisque l'overlay y est déjà toujours affiché
(pas de `:hover` tactile).

- Élément : `<a href={project.prototypeUrl} target="_blank"
  rel="noopener noreferrer" aria-label="Ouvrir le prototype de
  {project.title} dans un nouvel onglet">`
- Position : `absolute bottom-4 right-4 z-10`, imbriqué dans le
  panneau d'overlay (`absolute inset-0`) qui sert de contexte de
  positionnement.
- Forme : bouton circulaire (`size-10`/`size-11`), fond
  `bg-white/90`, icône `text-primary-900` — même traitement visuel que
  le badge catégorie (fond clair, texte/icône foncé) pour rester
  cohérent et lisible sur n'importe quelle photo de fond.
- Icône : flèche diagonale sortant d'un carré (pictogramme "ouvrir
  dans un nouvel onglet" standard), en SVG inline comme les autres
  icônes du composant (chevron du filtre mobile).
- Interaction : léger `scale` au survol/focus (`hover:scale-105
  focus-visible:scale-105 transition-transform`) pour l'affordance ;
  anneau de focus visible au clavier (`focus-visible:outline` ou
  équivalent Tailwind) puisque c'est un lien cliquable indépendant.

## Zone de tap élargie sur mobile

Sur mobile, viser précisément l'icône au doigt est peu confortable :
toute la carte mène donc aussi au prototype. Un second `<a>` plein
cadre (`absolute inset-0`), frère de l'icône plutôt qu'à l'intérieur
de l'overlay, retiré du DOM à partir de `sm` (`sm:hidden`) puisque le
clic y reste volontairement limité à l'icône révélée au survol.

- `z-0`, sous l'icône (`z-10`) : l'icône garde sa propre cible de tap
  au lieu d'être recouverte — les deux mènent à la même URL, donc
  peu importe lequel des deux reçoit le tap.
- `aria-hidden="true"` et `tabIndex={-1}` : l'icône ci-dessus est déjà
  le lien accessible équivalent (même `aria-label`) ; ce calque ne
  fait qu'agrandir la zone de tap tactile, il n'est pas dupliqué au
  clavier ni pour un lecteur d'écran.

## Hors périmètre

- Pas de changement au comportement de survol existant (titre/
  sous-titre/badge dans l'overlay) — le bouton suit la même règle de
  visibilité qu'eux, il n'a pas de logique séparée.
