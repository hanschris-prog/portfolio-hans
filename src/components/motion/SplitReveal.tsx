import { motion, useReducedMotion } from "motion/react";

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Titre qui se dévoile mot par mot : chaque mot monte depuis un masque. L'observation porte sur
 * le <h2> et non sur les mots, car un mot entièrement masqué n'est jamais vu comme visible.
 */
export function SplitReveal({ text, className = "" }: { text: string; className?: string }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <h2 className={className}>{text}</h2>;

  return (
    <motion.h2
      className={className}
      aria-label={text}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09 } } }}
    >
      {text.split(" ").map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden>
          <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-bottom">
            <motion.span
              className="inline-block origin-bottom-left"
              variants={{
                hidden: { y: "115%", rotate: 6 },
                visible: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: EASE_OUT_EXPO } },
              }}
            >
              {word}
            </motion.span>
          </span>{" "}
        </span>
      ))}
    </motion.h2>
  );
}
