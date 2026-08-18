import thumbNonvi from "../assets/projects/project-nonvi.webp";
import thumbAfrikaTalents from "../assets/projects/project-afrika-talents.webp";
import thumbAgora from "../assets/projects/project-agora.webp";
import thumbGrandPublic from "../assets/projects/project-grand-public.webp";

export type ProjectCategory = "UI/UX" | "Conception d'applications" | "Conception graphique";

export type Project = {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  thumbnail: string;
  prototypeUrl?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "nonvi",
    title: "Projet Nonvi Voyage",
    subtitle: "Plateforme de réservation",
    category: "UI/UX",
    thumbnail: thumbNonvi,
    prototypeUrl:
      "https://www.figma.com/proto/OuzMbW9Sl9VGwQyGg5LfU4/Nonvi-voyage?node-id=5-112&starting-point-node-id=5%3A112&scaling=scale-down-width&content-scaling=fixed&t=UvcLFBtwJdsUq33i-1",
  },
  {
    id: "afrika-talents",
    title: "Projet Afrika Talents",
    subtitle: "Plateforme de recrutement",
    category: "UI/UX",
    thumbnail: thumbAfrikaTalents,
    prototypeUrl:
      "https://www.figma.com/proto/Vpk1VLhTO4WD29u9vQ2nla/AFRICA_?page-id=554%3A2454&node-id=7401-45889&viewport=2916%2C5771%2C0.29&t=NmWpxRlRDpTRlEjx-1&scaling=scale-down-width&content-scaling=fixed&starting-point-node-id=7401%3A45889",
  },
  {
    id: "agora",
    title: "Projet Agora",
    subtitle: "Réservation d'espaces & équipements",
    category: "UI/UX",
    thumbnail: thumbAgora,
    prototypeUrl:
      "https://www.figma.com/proto/s4MxmUjsLX8YhtupkZWvzY/AGORA-Coworking-Space?node-id=1499-11017&viewport=-4076%2C-447%2C0.16&t=kCnRPabF1P5cSv4s-1&scaling=scale-down-width&content-scaling=fixed&starting-point-node-id=1499%3A11017&page-id=1%3A2",
  },
  {
    id: "grand-public",
    title: "Projet Grand Public",
    subtitle: "Application mobile multimédia",
    category: "Conception d'applications",
    thumbnail: thumbGrandPublic,
    prototypeUrl:
      "https://www.figma.com/proto/b6i1nr3HAQsae1Amtd46KM/Grand-public-RFT?node-id=3-9&starting-point-node-id=3%3A4&t=msZXctNacrpKcogj-1",
  },
];
