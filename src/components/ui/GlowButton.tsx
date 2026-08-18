import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { type MouseEvent, type ReactNode } from "react";

type GlowButtonProps = {
  children: ReactNode;
  href?: string;
  icon?: ReactNode;
  size?: "sm" | "md";
  className?: string;
  download?: boolean | string;
  /** Si fourni, le bouton devient un vrai <button> (utile dans un <form>) au
   * lieu d'un lien <a> — un <a> ne déclenche jamais la soumission d'un
   * formulaire, même cliqué à l'intérieur d'un <form>. */
  type?: "button" | "submit";
  disabled?: boolean;
};

/**
 * Pill-shaped CTA button with a soft radial glow + drop shadow, matching the
 * "Discuter maintenant" / "Télécharger mon cv" buttons in the Figma hero.
 * Rend un <a> si `href` est fourni (navigation), ou un <button> si `type`
 * est fourni (action/formulaire) — jamais les deux à la fois.
 */
export function GlowButton({
  children,
  href,
  icon,
  size = "md",
  className = "",
  download,
  type,
  disabled = false,
}: GlowButtonProps) {
  // py-3 sur "sm" (au lieu de py-2) : la zone tactile atteint ~44px de haut, le minimum
  // recommandé pour une cible sur mobile (le bouton "Discutons-en" reste visible sur tous les
  // écrans, y compris téléphone, à côté du hamburger).
  const sizing = size === "md" ? "gap-2 px-6 py-3.5 text-base" : "gap-1.5 px-4 py-3 text-sm";
  const classes = `group relative flex items-center justify-center ${sizing} shrink-0 overflow-hidden rounded-full bg-primary-600 font-medium text-white shadow-[0px_8px_16px_0px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${className}`;

  // Effet "magnétique" (façon sites Awwards) : le bouton suit légèrement le curseur à proximité.
  // Porté par un motion.span WRAPPER, pas par le <a>/<button> lui-même : ce dernier a déjà un
  // hover:-translate-y-0.5 (transform CSS via :hover) — lui appliquer aussi le transform de
  // Motion en inline style écraserait ce hover existant (même conflit que Motion vs classes CSS
  // rencontré ailleurs sur le site). Le wrapper reprend "w-full" du `className` appelant quand
  // présent, pour que les boutons pleine largeur (mobile) restent pleine largeur.
  const reduceMotion = useReducedMotion();
  const magnetX = useMotionValue(0);
  const magnetY = useMotionValue(0);
  const springX = useSpring(magnetX, { stiffness: 200, damping: 15, mass: 0.4 });
  const springY = useSpring(magnetY, { stiffness: 200, damping: 15, mass: 0.4 });

  function handleMagnetMove(e: MouseEvent<HTMLSpanElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    magnetX.set((e.clientX - (rect.left + rect.width / 2)) * 0.3);
    magnetY.set((e.clientY - (rect.top + rect.height / 2)) * 0.3);
  }

  function handleMagnetLeave() {
    magnetX.set(0);
    magnetY.set(0);
  }

  const content = (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full opacity-70"
        style={{
          background:
            "radial-gradient(120% 160% at 32% 20%, rgba(171,178,186,0.5), rgba(128,139,151,0.35) 35%, rgba(255,255,255,0) 70%)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_-2px_-3px_4px_0px_rgba(255,255,255,0.15)]"
      />
      <span className="relative">{children}</span>
      {icon && <span className="relative shrink-0">{icon}</span>}
    </>
  );

  const button = type ? (
    <button type={type} disabled={disabled} className={classes}>
      {content}
    </button>
  ) : (
    <a href={href ?? "#"} download={download} className={classes}>
      {content}
    </a>
  );

  // Sous prefers-reduced-motion, pas de wrapper du tout : le bouton reste exactement l'élément
  // d'origine, aucune surface supplémentaire à gérer.
  if (reduceMotion) return button;

  return (
    <motion.span
      className={`inline-block ${className.includes("w-full") ? "w-full" : ""}`}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMagnetMove}
      onMouseLeave={handleMagnetLeave}
    >
      {button}
    </motion.span>
  );
}
