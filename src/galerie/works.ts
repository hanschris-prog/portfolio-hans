// Données de la galerie. Aucun import : ce fichier est aussi testé avec `node --test`.

export const CATEGORIES = ["Affiches et flyers", "Logos et identités", "Mockups et packaging", "Réseaux sociaux"] as const;
export const PER_ROOM = 24;

export type Work = {
  id: string;
  title: string;
  category: string;
  project?: string;
  description: string;
  year: number | null;
  image: string;
  thumbnail: string;
};

/** Œuvres de l'API ; tant qu'il n'y en a aucune, les projets du portfolio tiennent la salle. */
export function galleryWorks(answer: unknown, projects: { id: string; title: string; subtitle: string; thumbnail: string }[]): Work[] {
  const list = (answer as { works?: unknown } | null)?.works;
  if (Array.isArray(list) && list.length > 0) return list as Work[];
  return projects
    .filter((p) => p.thumbnail)
    .map((p) => ({
      id: `projet-${p.id}`, title: p.title, category: CATEGORIES[2], description: p.subtitle,
      year: null, image: p.thumbnail, thumbnail: p.thumbnail,
    }));
}

export const projectNames = (works: Work[]) =>
  [...new Set(works.map((w) => w.project ?? "").filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));

export function filterWorks(works: Work[], category: string | null, query = "", project = ""): Work[] {
  const needle = query.trim().toLocaleLowerCase("fr");
  return works.filter(
    (w) =>
      (!category || w.category === category) &&
      (!project || w.project === project) &&
      (!needle || `${w.title} ${w.project ?? ""}`.toLocaleLowerCase("fr").includes(needle)),
  );
}

export const roomCount = (total: number) => Math.max(1, Math.ceil(total / PER_ROOM));
