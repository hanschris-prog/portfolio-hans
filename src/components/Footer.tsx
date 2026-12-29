import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "./motion/SplitReveal";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    // bg-primary-900 : même fond que toutes les autres sections (Hero, Stats, Projects...),
    // pour rester cohérent avec la DA au lieu du primary-500 (bleu-gris plus clair) précédent,
    // qui créait une bande visiblement plus claire tout en bas de la page.
    <footer className="bg-primary-900 px-6 py-16 text-center md:px-12">
      <motion.p
        aria-hidden
        className="mb-8 overflow-hidden font-display text-[11vw] leading-none font-bold whitespace-nowrap text-primary-500 select-none"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.6 }}
        transition={{ staggerChildren: 0.05 }}
      >
        {[..."HANS DOSSOU"].map((letter, i) => (
          <motion.span
            key={i}
            className="inline-block"
            variants={{
              hidden: { y: "110%" },
              visible: { y: "0%", transition: { duration: 0.9, ease: EASE_OUT_EXPO } },
            }}
          >
            {letter === " " ? "\u00a0" : letter}
          </motion.span>
        ))}
      </motion.p>
      <p className="text-base font-medium text-primary-100">Copyright © {year}. Conçu et développé par Hans DOSSOU.</p>
    </footer>
  );
}
