import { useEffect, useRef, useState } from "react";

const STATS = [
  { value: "02", suffix: "+", label: "Années d'expérience" },
  { value: "20", suffix: "+", label: "Projets réussis terminés" },
  { value: "95", suffix: "%", label: "Taux de Satisfaction Client" },
];

/** Fait défiler `value` de 0 jusqu'à sa cible une fois `start` passé à true (déclenché au scroll). */
function AnimatedStatValue({ value, suffix, start }: { value: string; suffix: string; start: boolean }) {
  const target = parseInt(value, 10);
  const digits = value.length;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!start) return;

    const duration = 1500;
    const startTime = performance.now();
    let frame: number;

    function tick(now: number) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3; // ease-out : ralentit en approchant la cible
      setDisplay(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [start, target]);

  return (
    <p className="font-mono text-5xl font-bold md:text-6xl">
      {String(display).padStart(digits, "0")}
      <span className="text-[#325a87]">{suffix}</span>
    </p>
  );
}

export function Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const [start, setStart] = useState(false);

  // Déclenche le comptage une seule fois, quand la section entre dans le viewport.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStart(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="bg-primary-900 py-8">
      {/*
        Figma : 394px entre chaque bloc de stat sur le canevas de référence 1920px (394/1920 =
        20.5208vw). On garde ce ratio fluide plafonné à 394px, et on élargit le conteneur pour
        laisser la place aux 3 blocs + 2 écarts (~1298px de contenu à pleine largeur) sans passer
        à la ligne trop tôt ; flex-wrap reste le filet de sécurité sur mobile.
      */}
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-center gap-x-[min(20.5208vw,394px)] gap-y-8 px-6 text-center text-white">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-5">
            <AnimatedStatValue value={stat.value} suffix={stat.suffix} start={start} />
            <p className="max-w-[210px] text-sm font-semibold opacity-60">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
