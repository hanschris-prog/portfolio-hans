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
};

export const PROJECTS: Project[] = [
  {
    id: "nonvi",
    title: "Projet Nonvi Voyage",
    subtitle: "Plateforme de réservation",
    category: "UI/UX",
    thumbnail: thumbNonvi,
  },
  {
    id: "afrika-talents",
    title: "Projet Afrika Talents",
    subtitle: "Plateforme de recrutement",
    category: "UI/UX",
    thumbnail: thumbAfrikaTalents,
  },
  {
    id: "agora",
    title: "Projet Agora",
    subtitle: "Réservation d'espaces & équipements",
    category: "UI/UX",
    thumbnail: thumbAgora,
  },
  {
    id: "grand-public",
    title: "Projet Grand Public",
    subtitle: "Application mobile multimédia",
    category: "Conception d'applications",
    thumbnail: thumbGrandPublic,
  },
];
