import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const LABELS: Record<string, string> = {
  "#": "Accueil",
  "#projets": "Projets",
  "#a-propos": "Parcours",
  "#services": "Services",
  "#contact": "Contact",
};
const COVER = 0.55; // secondes avant le saut vers la section
const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Transition de section : au clic sur un lien d'ancre, deux rideaux recouvrent l'écran, la page
 * saute à la section pendant qu'elle est masquée, puis les rideaux se retirent vers le haut.
 */
export function SectionWipe() {
  const reduceMotion = useReducedMotion();
  const [hash, setHash] = useState<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (reduceMotion) return;
    let timer: number;

    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.("a[href^='#']");
      const href = link?.getAttribute("href");
      if (!href || !(href in LABELS)) return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      setHash(href);

      timer = window.setTimeout(() => {
        const target = href === "#" ? null : document.querySelector<HTMLElement>(href);
        if (target) target.scrollIntoView({ behavior: "instant" });
        else window.scrollTo({ top: 0, behavior: "instant" });
        history.pushState(null, "", href);
        // Le focus suit la navigation (clavier et lecteurs d'écran).
        if (target) {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
        setHash(null);
        busy.current = false;
      }, COVER * 1000 + 150);
    }

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(timer);
      busy.current = false;
    };
  }, [reduceMotion]);

  return (
    <AnimatePresence>
      {hash && (
        <div key="wipe" aria-hidden className="fixed inset-0 z-[150]">
          <motion.div
            className="absolute inset-0 bg-secondary-500"
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%", transition: { duration: COVER, ease: EASE, delay: 0.12 } }}
            transition={{ duration: COVER, ease: EASE }}
          />
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-primary-900"
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%", transition: { duration: COVER, ease: EASE } }}
            transition={{ duration: COVER, ease: EASE, delay: 0.1 }}
          >
            <span className="overflow-hidden py-2">
              <motion.span
                className="block font-display text-4xl font-semibold text-secondary-50 uppercase md:text-7xl"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.45, ease: EASE, delay: 0.3 }}
              >
                {LABELS[hash]}
              </motion.span>
            </span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
