import { createContext, useContext } from "react";
import { WHATSAPP_NUMBER } from "./contact";
import { EXPERIENCE } from "./experience";
import type { SiteContent } from "./mergeContent";
import { PROJECTS } from "./projects";
import { SERVICES } from "./services";
import { TESTIMONIALS } from "./testimonials";

// Contenu intégré au site : affiché tant que l'API n'a pas répondu, et en secours si elle
// est indisponible. Les modifications courantes se font dans l'espace d'administration.
export const DEFAULT_CONTENT: SiteContent = {
  settings: {
    heroText:
      "Designer UI/UX passionné, j'accompagne entreprises et entrepreneurs dans la création d'expériences digitales à fort impact. De la conception à l'intégration front-end, appuyée par l'IA et un prompt engineering maîtrisé, je livre des interfaces intuitives et un branding cohérent, plus vite et sans compromis sur la qualité.",
    typewriterWords: ["Créativité", "Construire", "Designer"],
    whatsapp: WHATSAPP_NUMBER,
    email: "doshans.designer@yahoo.com",
    phone: "+229 0166869870",
    address: "Cotonou, Bénin",
    linkedin: "https://www.linkedin.com/in/hans-dossou-649687342/",
    instagram: "https://www.instagram.com/hans_keyz01?igsh=MW9rMWd6cWpidTF1aA%3D%3D&utm_source=qr",
    facebook: "https://www.facebook.com/hansdossou.silv/",
    cvUrl: "/cv-hans-dossou.pdf",
  },
  projects: PROJECTS,
  experiences: EXPERIENCE,
  services: SERVICES,
  testimonials: TESTIMONIALS,
  strengths: [
    { icon: "users", label: "Expérience & Design d'interface (UX/UI)" },
    { icon: "pen-tool", label: "Création d'identité visuelle" },
    { icon: "star", label: "Branding & Image de marque" },
    { icon: "layout", label: "Design System" },
    { icon: "layers", label: "Maquettage & Prototypage" },
    { icon: "brush", label: "Direction artistique" },
    { icon: "image", label: "Graphisme & Illustration" },
    { icon: "ai-layout", label: "Intégration maquette avec IA" },
    { icon: "sparkles", label: "Prompting IA" },
  ],
  skills: [
    "UX Research", "UX Design", "Figma", "Design mobile", "Claude AI", "Photoshop",
    "Illustrator", "Design system", "Prompt Engineering", "Identité visuelle", "Branding", "UI Design",
  ],
  stats: [
    { value: "02", suffix: "+", label: "Années d'expérience", labelMobile: "Expérience" },
    { value: "20", suffix: "+", label: "Projets réussis terminés", labelMobile: "Projets réussis" },
    { value: "95", suffix: "%", label: "Taux de Satisfaction Client", labelMobile: "Satisfaction" },
  ],
};

export const ContentContext = createContext<SiteContent>(DEFAULT_CONTENT);

export const useContent = () => useContext(ContentContext);

export const whatsappUrl = (number: string) => `https://wa.me/${number.replace(/\D/g, "")}`;
