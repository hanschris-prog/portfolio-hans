import { motion, useScroll, useSpring } from "motion/react";

/** Fine barre dorée en haut de l'écran : avancement de la lecture de la page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-secondary-500" />;
}
