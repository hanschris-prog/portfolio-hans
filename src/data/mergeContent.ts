// Fusion entre le contenu intégré au site (secours) et celui de l'espace d'administration.
// Aucun import : ce fichier est aussi testé avec `node --test`.

export type Settings = {
  heroText: string;
  typewriterWords: string[];
  whatsapp: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  cvUrl: string;
};

export type SiteContent = {
  settings: Settings;
  projects: { id: string; title: string; subtitle: string; category: string; thumbnail: string;
    description?: string; prototypeUrl?: string; documentUrl?: string | null; gallery?: string[];
  }[];
  experiences: {
    role: string; duration: string; period: string; description: string;
    logo: string; logoAlt: string; onLightCard?: boolean; largeLogo?: boolean;
  }[];
  services: { number: string; title: string; tag: string; description: string }[];
  testimonials: { name: string; role: string; location: string; quote: string; avatar: string }[];
  strengths: { label: string; icon: string }[];
  skills: string[];
  stats: { value: string; suffix: string; label: string; labelMobile: string }[];
};

const LISTS = ["projects", "experiences", "services", "testimonials", "strengths", "skills", "stats"] as const;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function mergeContent(defaults: SiteContent, answer: unknown): SiteContent {
  // Pas de fiche « informations générales » : rien n'a encore été importé dans la base.
  if (!isObject(answer) || !isObject(answer.settings)) return defaults;

  const settings: Record<string, unknown> = { ...defaults.settings };
  for (const [key, value] of Object.entries(answer.settings)) {
    const empty = !value || (Array.isArray(value) && value.length === 0);
    if (!empty) settings[key] = value;
  }

  const merged = { ...defaults, settings: settings as Settings } as Record<string, unknown>;
  for (const list of LISTS) {
    if (Array.isArray(answer[list])) merged[list] = answer[list];
  }
  return merged as SiteContent;
}
