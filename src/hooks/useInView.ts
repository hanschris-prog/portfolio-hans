import { useEffect, useRef, useState } from "react";

/**
 * Détecte l'entrée d'un élément dans le viewport, une seule fois (se déconnecte ensuite) —
 * même pattern que le déclenchement du compteur dans `Stats.tsx`, extrait ici pour être
 * réutilisé par les sections qui font un simple fondu + translateY au scroll.
 */
export function useInView<T extends HTMLElement>(options?: IntersectionObserverInit) {
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, options);
    observer.observe(el);

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ref, isVisible };
}
