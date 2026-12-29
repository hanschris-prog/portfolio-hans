import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const NAME = "HANS DOSSOU";
const TYPING_SPEED = 60; // ms par caractère, façon machine à écrire (même principe que Typewriter.tsx)
const COUNT_DURATION = 1500; // ms, durée du compteur 0→100%
const EXIT_DELAY = 250; // ms, pause après les 100% avant de lancer la sortie
const EXIT_DURATION = 1000; // ms, sortie en rideau de l'overlay

/** Révèle `text` caractère par caractère à intervalle fixe, façon machine à écrire — one-shot,
 * pas de cycle ni de suppression (contrairement à `Typewriter.tsx`, utilisé pour "PARLONS DE"). */
function useTypewriterOnce(text: string, speed: number) {
  const [length, setLength] = useState(0);

  useEffect(() => {
    if (length >= text.length) return;
    const timeout = setTimeout(() => setLength((l) => l + 1), speed);
    return () => clearTimeout(timeout);
  }, [length, text, speed]);

  return { typed: text.slice(0, length), done: length >= text.length };
}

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
 * Écran de chargement plein écran, joué une fois par session (cf. App.tsx) : le nom se
 * tape lettre par lettre façon machine à écrire (curseur clignotant compris) pendant qu'un
 * compteur défile de 0 à 100%, puis l'overlay s'efface (fondu + léger scale). Absent sous
 * `prefers-reduced-motion` — `onDone` est alors appelé immédiatement, le site s'affiche
 * directement.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const reduceMotion = useReducedMotion();
  const { typed, done: typingDone } = useTypewriterOnce(NAME, TYPING_SPEED);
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

  // Prévient le parent une fois le rideau de sortie terminé.
  useEffect(() => {
    if (!isExiting) return;
    const timeout = setTimeout(onDone, EXIT_DURATION);
    return () => clearTimeout(timeout);
  }, [isExiting, onDone]);

  if (reduceMotion) return null;

  return (
    <div className="fixed inset-0 z-[200]">
      {/* Rideau doré qui suit le rideau sombre avec un léger retard. */}
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-secondary-500"
        animate={{ y: isExiting ? "-100%" : "0%" }}
        transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1], delay: 0.2 }}
      />
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-primary-900"
        animate={{ y: isExiting ? "-100%" : "0%" }}
        transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
      >
      <p className="flex items-baseline font-display text-4xl font-semibold tracking-[0.05em] text-secondary-50 uppercase md:text-6xl">
        <span aria-hidden>{typed}</span>
        {/* Curseur clignotant tant que la frappe n'est pas terminée — même traitement visuel
            que le curseur de Typewriter.tsx, dimensionné en `em` pour suivre la taille du texte. */}
        {!typingDone && (
          <span className="ml-1 inline-block h-[0.8em] w-[0.06em] animate-pulse bg-current align-middle" />
        )}
        <span className="sr-only">Hans Dossou</span>
      </p>
      <p className="font-mono text-sm tracking-[0.3em] text-secondary-500">{String(count).padStart(3, "0")}%</p>
      </motion.div>
    </div>
  );
}
