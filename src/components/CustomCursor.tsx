import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Curseur personnalisé (point + anneau à la traîne) qui suit la souris — comportement
 * uniforme partout, pas de grossissement au survol (décision explicite). Desktop uniquement
 * (aucun vrai curseur sur tactile) et absent sous `prefers-reduced-motion` : un élément qui
 * suit en permanence la souris est exactement le type de mouvement que cette préférence vise
 * à supprimer. Le curseur natif n'est masqué (`cursor: none` sur `<body>`) qu'une fois ce
 * composant confirmé actif, jamais en CSS pur — pour ne jamais perdre le curseur si le
 * composant ne se monte pas.
 */
export function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const [isCoarsePointer, setIsCoarsePointer] = useState(true);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { damping: 25, stiffness: 300, mass: 0.5 });
  const ringY = useSpring(y, { damping: 25, stiffness: 300, mass: 0.5 });

  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse)");
    setIsCoarsePointer(query.matches);
    const handleChange = (e: MediaQueryListEvent) => setIsCoarsePointer(e.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  const active = !reduceMotion && !isCoarsePointer;

  useEffect(() => {
    if (!active) return;

    document.body.classList.add("custom-cursor-active");
    const handleMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMove);
    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", handleMove);
    };
  }, [active, x, y]);

  if (!active) return null;

  // Centrage par marge négative fixe (moitié de la taille de chaque élément), pas par
  // `-translate-x/y-1/2` : ce dernier est un `transform` CSS de classe, que le `transform`
  // inline posé par Motion pour x/y (style={{x, y}}) écraserait entièrement (les deux pilotent
  // la même propriété CSS) — la marge ne partage pas cette propriété, donc pas de conflit.
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[100] -ml-1 -mt-1 size-2 rounded-full bg-secondary-500"
        style={{ x, y }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[100] -ml-4 -mt-4 size-8 rounded-full border border-secondary-500/60"
        style={{ x: ringX, y: ringY }}
      />
    </>
  );
}
