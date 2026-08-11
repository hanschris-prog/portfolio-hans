import projectThumb from "../assets/figma/project-thumb-default.png";

export type ProjectCategory = "UI/UX" | "Conception d'applications" | "Conception graphique";

export type Project = {
  id: string;
  title: string;
  category: ProjectCategory;
  thumbnail: string;
};

// The Figma source reuses one placeholder thumbnail for all 6 project slots —
// swap `thumbnail` for real case-study images as they're ready.
export const PROJECTS: Project[] = [
  { id: "p1", title: "Projet 1", category: "UI/UX", thumbnail: projectThumb },
  { id: "p2", title: "Projet 2", category: "Conception d'applications", thumbnail: projectThumb },
  { id: "p3", title: "Projet 3", category: "Conception graphique", thumbnail: projectThumb },
  { id: "p4", title: "Projet 4", category: "UI/UX", thumbnail: projectThumb },
  { id: "p5", title: "Projet 5", category: "Conception d'applications", thumbnail: projectThumb },
  { id: "p6", title: "Projet 6", category: "Conception graphique", thumbnail: projectThumb },
];
