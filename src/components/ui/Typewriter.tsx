import { useEffect, useState } from "react";

type TypewriterProps = {
  words: string[];
  className?: string;
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
};

/**
 * Cycles through `words`, revealing/deleting them letter by letter, matching the
 * Figma "Typewriter" component (node 141:79) — a real reveal animation, not just
 * a blinking cursor after static text.
 */
export function Typewriter({
  words,
  className = "",
  typingSpeed = 90,
  deletingSpeed = 45,
  pauseDuration = 1800,
}: TypewriterProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">("typing");

  useEffect(() => {
    const currentWord = words[wordIndex] ?? "";

    if (phase === "typing") {
      if (text.length < currentWord.length) {
        const timeout = setTimeout(() => setText(currentWord.slice(0, text.length + 1)), typingSpeed);
        return () => clearTimeout(timeout);
      }
      const timeout = setTimeout(() => setPhase("pausing"), pauseDuration);
      return () => clearTimeout(timeout);
    }

    if (phase === "pausing") {
      const timeout = setTimeout(() => setPhase("deleting"), 0);
      return () => clearTimeout(timeout);
    }

    // phase === "deleting"
    if (text.length > 0) {
      const timeout = setTimeout(() => setText(currentWord.slice(0, text.length - 1)), deletingSpeed);
      return () => clearTimeout(timeout);
    }
    setWordIndex((index) => (index + 1) % words.length);
    setPhase("typing");
  }, [text, phase, wordIndex, words, typingSpeed, deletingSpeed, pauseDuration]);

  return (
    <span className={`relative inline-block ${className}`}>
      <span aria-hidden="true">{text}</span>
      <span className="ml-1 inline-block h-[0.8em] w-[6px] animate-pulse bg-current align-middle" />
      <span className="sr-only">{words.join(", ")}</span>
    </span>
  );
}
