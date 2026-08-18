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

Seule l'entrée `nonvi` reçoit une valeur pour `prototypeUrl` (l'URL
ci-dessus). Les 3 autres projets n'ont pas ce champ — pas de prototype
public pour l'instant, donc pas de bouton affiché pour eux.

## UI

`src/components/Projects.tsx`, dans `ProjectCard` : si
`project.prototypeUrl` est défini, on rend un bouton-lien
supplémentaire, **frère** du panneau d'overlay (donc en dehors de son
`opacity-0`/`group-hover:opacity-100`) pour qu'il reste visible en
permanence, à tous les breakpoints.

- Élément : `<a href={project.prototypeUrl} target="_blank"
  rel="noopener noreferrer" aria-label="Ouvrir le prototype de
  {project.title} dans un nouvel onglet">`
- Position : `absolute bottom-4 right-4 z-10`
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

## Hors périmètre

- Pas de bouton pour Afrika Talents, Agora, Grand Public — champ
  optionnel, rien à afficher tant qu'ils n'ont pas de `prototypeUrl`.
- Pas de changement au comportement de survol existant (titre/
  sous-titre/badge dans l'overlay) — le nouveau bouton est additif et
  indépendant.
