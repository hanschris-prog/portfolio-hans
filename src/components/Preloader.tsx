import { motion, useReducedMotion, type Variants } from "motion/react";
import { useEffect, useState } from "react";

const WORDS = ["HANS", "DOSSOU"];
const COUNT_DURATION = 1500; // ms, durée du compteur 0→100%
const EXIT_DELAY = 250; // ms, pause après les 100% avant de lancer la sortie
const EXIT_DURATION = 500; // ms, fondu de sortie de l'overlay

const CONTAINER_VARIANTS: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const LETTER_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

/** Fait défiler un compteur de 0 à 100 sur `duration` ms, easing ease-out — même principe que
 * `useCountUp` dans Stats.tsx, mais démarré immédiatement au montage plutôt que sur IO. */
function useLoadCounter(duration: number) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let frame: number;

    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(eased * 100));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [duration]);

  return value;
}

/**
 * Écran de chargement plein écran, rejoué à chaque chargement complet de la page : le nom
 * apparaît lettre par lettre pendant qu'un compteur défile de 0 à 100%, puis l'overlay s'efface
 * (fondu + léger scale). Absent sous `prefers-reduced-motion` — `onDone` est alors appelé
 * immédiatement, le site s'affiche directement.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const reduceMotion = useReducedMotion();
  const count = useLoadCounter(COUNT_DURATION);
  const [isExiting, setIsExiting] = useState(false);

  // Sous reduced-motion, pas de preloader du tout : on prévient immédiatement le parent.
  useEffect(() => {
    if (reduceMotion) onDone();
  }, [reduceMotion, onDone]);

  // Scroll verrouillé tant que le preloader est affiché.
  useEffect(() => {
    if (reduceMotion) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [reduceMotion]);

  // Lance la sortie une fois le compteur arrivé à 100%, après une courte pause.
  useEffect(() => {
    if (reduceMotion || count < 100) return;
    const timeout = setTimeout(() => setIsExiting(true), EXIT_DELAY);
    return () => clearTimeout(timeout);
  }, [reduceMotion, count]);

  // Prévient le parent une fois le fondu de sortie terminé.
  useEffect(() => {
    if (!isExiting) return;
    const timeout = setTimeout(onDone, EXIT_DURATION);
    return () => clearTimeout(timeout);
  }, [isExiting, onDone]);

  if (reduceMotion) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-primary-900"
      initial={{ opacity: 1, scale: 1 }}
      animate={{ opacity: isExiting ? 0 : 1, scale: isExiting ? 1.05 : 1 }}
      transition={{ duration: EXIT_DURATION / 1000, ease: "easeInOut" }}
    >
      <motion.p
        initial="hidden"
        animate="visible"
        variants={CONTAINER_VARIANTS}
        className="flex gap-4 font-display text-4xl font-semibold tracking-[0.05em] text-secondary-50 uppercase md:gap-6 md:text-6xl"
      >
        {WORDS.map((word, wi) => (
          <span key={wi} className="flex">
            {[...word].map((char, ci) => (
              <motion.span key={ci} variants={LETTER_VARIANTS}>
                {char}
              </motion.span>
            ))}
          </span>
        ))}
      </motion.p>
      <p className="font-mono text-sm tracking-[0.3em] text-secondary-500">{String(count).padStart(3, "0")}%</p>
    </motion.div>
  );
}
