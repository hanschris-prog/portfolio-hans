import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const LABELS: Record<string, string> = {
  "#": "Accueil",
  "#projets": "Projets",
  "#a-propos": "Parcours",
  "#services": "Services",
  "#contact": "Contact",
};
const COVER = 0.42; // secondes avant le saut vers la section
const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Transition de section : au clic sur un lien d'ancre, sept touches recouvrent l'écran, la page
 * saute à la section pendant qu'elle est masquée, puis les touches se retirent.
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
      }, COVER * 1000 + 60);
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
        <motion.div
          key="wipe"
          aria-hidden
          className="fixed inset-0 z-[150] flex"
          initial="hidden"
          animate="cover"
          exit="leave"
        >
          {Array.from({ length: 7 }, (_, i) => (
            <motion.div
              key={i}
              className="h-full flex-1 border-r border-secondary-500/40 bg-primary-900"
              variants={{
                hidden: { scaleY: 0, originY: 1 },
                cover: { scaleY: 1, originY: 1, transition: { duration: 0.26, ease: EASE, delay: i * 0.025 } },
                leave: { scaleY: 0, originY: 0, transition: { duration: 0.3, ease: EASE, delay: i * 0.025 } },
              }}
            />
          ))}
          <motion.span
            className="absolute inset-0 flex items-center justify-center font-display text-4xl font-semibold text-secondary-400 uppercase md:text-7xl"
            variants={{
              hidden: { opacity: 0, letterSpacing: "0.4em" },
              cover: { opacity: 1, letterSpacing: "0.05em", transition: { duration: 0.3, delay: 0.15 } },
              leave: { opacity: 0, transition: { duration: 0.15 } },
            }}
          >
            {LABELS[hash]}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
