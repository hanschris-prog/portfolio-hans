import logoMaxmagic from "../assets/figma/logo-maxmagic.png";
import logoSpecialtouch from "../assets/figma/logo-specialtouch.png";
import logoKpsgroupe from "../assets/figma/logo-kpsgroupe.png";

export type ExperienceItem = {
  duration: string;
  role: string;
  period: string;
  description: string;
  logo: string;
  logoAlt: string;
  /** Le logo Special Touch est un pavé blanc opaque (texte noir) : illisible
   * sur fond sombre sans carte claire derrière, contrairement aux 2 autres
   * logos qui sont déjà blancs/transparents. Matché depuis la maquette Figma. */
  onLightCard?: boolean;
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    duration: "06 Mois",
    role: "UI/UX Designer",
    period: "Oct 2024 – Jan 2025",
    description: "Conception de maquettes Hi-Fi d'application mobile.",
    logo: logoMaxmagic,
    logoAlt: "Maxmagic",
  },
  {
    duration: "03 Mois",
    role: "Graphiste & UI/UX Designer",
    period: "Juil 2025 - Août 2025",
    description: "Conception d'identités visuelles et de supports de communication digitaux.",
    logo: logoSpecialtouch,
    logoAlt: "Special Touch",
    onLightCard: true,
  },
  {
    duration: "En cours",
    role: "UX/UI Designer & Brand Designer",
    period: "Sep 2025 –",
    description: "Optimisation de parcours utilisateurs et design system pour solutions SaaS.",
    logo: logoKpsgroupe,
    logoAlt: "KPS Groupe",
  },
];
