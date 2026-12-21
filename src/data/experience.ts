import logoMaxmagic from "../assets/figma/logo-maxmagic.png";
import logoSpecialtouch from "../assets/figma/logo-specialtouch.webp";
import logoKpsgroupe from "../assets/figma/logo-kpsgroupe.png";

export type ExperienceItem = {
  duration: string;
  role: string;
  period: string;
  description: string;
  logo: string;
  logoAlt: string;
  /** Le logo Special Touch a un fond blanc et du texte sombre : illisible
   * directement sur le fond sombre de la section sans carte claire derrière,
   * contrairement aux 2 autres logos qui sont déjà blancs/transparents. */
  onLightCard?: boolean;
  /** Logo très large et plat (KPS Groupe) : affiché plus haut sur mobile. */
  largeLogo?: boolean;
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    duration: "04 Mois",
    role: "UI/UX Designer",
    period: "Oct 2024 – Jan 2025",
    description: "Conception de maquettes Hi-Fi d'application mobile.",
    logo: logoMaxmagic,
    logoAlt: "Maxmagic",
  },
  {
    duration: "02 Mois",
    role: "Graphiste & UI/UX Designer",
    period: "Juil 2025 – Août 2025",
    description: "Application de tâches sur des sites WordPress, conception Figma et création de quelques supports digitaux.",
    logo: logoSpecialtouch,
    logoAlt: "Special Touch",
    onLightCard: true,
  },
  {
    duration: "En cours",
    role: "UX/UI Designer & Brand Designer",
    period: "Sep 2025 –",
    description: "Création et conception de maquettes Hi-Fi avec Figma, et intégration de maquettes avec l'IA.",
    logo: logoKpsgroupe,
    logoAlt: "KPS Groupe",
    largeLogo: true,
  },
];
