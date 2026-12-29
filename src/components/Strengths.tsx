import { motion } from "motion/react";
import iconUsers from "../assets/figma/icon-users.svg";
import iconPenTool from "../assets/figma/icon-pen-tool.svg";
import iconStar from "../assets/figma/icon-star.svg";
import iconLayout from "../assets/figma/icon-layout.svg";
import iconLayers from "../assets/figma/icon-layers.svg";
import iconBrush from "../assets/figma/icon-brush.svg";
import iconImage from "../assets/figma/icon-image.svg";
import iconAiLayout from "../assets/figma/icon-ai-layout.svg";
import iconSparkles from "../assets/figma/icon-sparkles.svg";
import { useContent } from "../data/content";
import { EASE_OUT_EXPO, SplitReveal } from "./motion/SplitReveal";

const ICONS: Record<string, string> = {
  users: iconUsers,
  "pen-tool": iconPenTool,
  star: iconStar,
  layout: iconLayout,
  layers: iconLayers,
  brush: iconBrush,
  image: iconImage,
  "ai-layout": iconAiLayout,
  sparkles: iconSparkles,
};

type Strength = { icon: string; label: string };

/** Carte compacte icône en haut / libellé en bas, pour la grille mobile 2 colonnes (< sm). */
function StrengthCardMobile({ item, index }: { item: Strength; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: (index % 2) * 0.1, ease: EASE_OUT_EXPO }}
      className="flex flex-col items-center justify-center gap-3 rounded-xl bg-white p-4 text-center drop-shadow-[0px_4px_6px_rgba(0,0,0,0.05)]">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-secondary-500 bg-white">
        <img src={ICONS[item.icon] ?? iconStar} alt="" className="size-5" />
      </span>
      <p className="text-[13px] leading-tight text-primary-900">{item.label}</p>
    </motion.div>
  );
}

/**
 * Carte desktop/tablette (>= sm) : fondu+translateY en cascade légère à l'entrée dans le
 * viewport (wrapper `.reveal` séparé) + légère élévation au survol (motion.div, whileHover) —
 * même séparation reveal/hover que Projects.tsx pour ne pas faire concurrence sur `transform`.
 */
function StrengthCard({ item, index }: { item: Strength; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, rotateX: -70, y: 60 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.1, ease: EASE_OUT_EXPO }}
      style={{ transformPerspective: 800 }}
    >
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="flex flex-col items-center justify-center gap-8 rounded-2xl bg-white p-10 text-center drop-shadow-[0px_4px_6px_rgba(0,0,0,0.05)]"
      >
        <div className="flex size-20 items-center justify-center rounded-full border border-secondary-500 bg-white">
          <img src={ICONS[item.icon] ?? iconStar} alt="" className="size-8" />
        </div>
        <p className="text-2xl leading-tight text-primary-900">{item.label}</p>
      </motion.div>
    </motion.div>
  );
}

export function Strengths() {
  const { strengths } = useContent();

  return (
    <section className="bg-primary-900 px-6 py-16 md:px-[167px] lg:py-24">
      <div className="mx-auto flex max-w-[1586px] flex-col gap-12">
        <SplitReveal text="Mes points forts" className="font-display text-3xl font-bold text-secondary-50 md:text-5xl" />

        {/*
          Mobile (< sm) : pas de défilement — grille statique 2 colonnes, tout visible d'un
          coup (les 8 premiers points forts forment 4 rangées de 2, "Prompting IA" continue
          seul sur une 5e rangée). À partir de sm, grille classique comme avant.
        */}
        <div className="grid grid-cols-2 gap-3 sm:hidden">
          {strengths.map((item, i) => (
            <StrengthCardMobile key={item.label} item={item} index={i} />
          ))}
        </div>

        <div className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {strengths.map((item, i) => (
            <StrengthCard key={item.label} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
