export type Service = {
  number: string;
  title: string;
  tag: string;
  description: string;
};

export const SERVICES: Service[] = [
  {
    number: "01",
    title: "UX / UI",
    tag: "Design",
    description:
      "Conception d'interfaces intuitives centrées sur l'utilisateur, alliant ergonomie cognitive et esthétique minimaliste pour une expérience mémorable.",
  },
  {
    number: "02",
    title: "Applications",
    tag: "Design",
    description:
      "Design de produits digitaux complexes. De la stratégie produit au prototypage haute fidélité pour iOS, Android et solutions SaaS.",
  },
  {
    number: "03",
    title: "Sites Web",
    tag: "Design",
    description:
      "Création de vitrines digitales performantes et immersives. Design adaptatif et narratif pour sublimer l'identité de votre marque en ligne.",
  },
  {
    number: "04",
    title: "Graphisme",
    tag: "Branding",
    description:
      "Identité visuelle, typographie sur-mesure et direction artistique. Construire un langage visuel fort et cohérent à travers tous vos supports.",
  },
  {
    number: "05",
    title: "Intégration IA",
    tag: "Figma & IA",
    description:
      "Intégration de maquettes Figma via l'intelligence artificielle, pour accélérer le passage du design à l'interface fonctionnelle sans compromis sur la qualité.",
  },
];
