import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * Réduit un bloc de largeur fixe (le widget hCaptcha, 303x78) quand la colonne est plus étroite
 * que lui, pour qu'il ne déborde pas sur téléphone. La fenêtre du défi, ajoutée au <body> par
 * hCaptcha, n'est pas touchée.
 */
export function FitWidth({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={ref} className="w-full min-w-0" style={{ height: height * scale }}>
      <div className="origin-top-left" style={{ width, transform: scale < 1 ? `scale(${scale})` : undefined }}>
        {children}
      </div>
    </div>
  );
}
