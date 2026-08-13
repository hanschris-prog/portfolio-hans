import { useEffect, useRef, useState } from "react";

const STATS = [
  { value: "02", suffix: "+", label: "Années d'expérience", labelMobile: "Expérience" },
  { value: "20", suffix: "+", label: "Projets réussis terminés", labelMobile: "Projets réussis" },
  { value: "95", suffix: "%", label: "Taux de Satisfaction Client", labelMobile: "Satisfaction" },
];

/** Fait défiler `target` de 0 jusqu'à sa valeur finale une fois `start` passé à true. */
function useCountUp(target: number, start: boolean) {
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

  return display;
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
    <section ref={sectionRef} className="bg-primary-900">
      {/*
        Mobile / tablette (< lg) : bloc compact fidèle au node Figma mobile "Stats_Row" —
        bordures fines haut/bas, 3 colonnes égales séparées par un filet vertical, chiffres en
        blanc uni (Inter Bold 28px, pas de suffixe coloré comme sur desktop) et libellés
        raccourcis ("Expérience" plutôt que "Années d'expérience", etc).
      */}
      <div className="grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 px-5 py-4 lg:hidden">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-1 text-center">
            <MobileStatValue value={stat.value} suffix={stat.suffix} start={start} />
            <p className="font-sans text-[min(2.82vw,11px)] text-primary-100">{stat.labelMobile}</p>
          </div>
        ))}
      </div>

      {/*
        Desktop (>= lg) : layout existant, écarts larges (394px Figma) entre les 3 blocs, avec
        suffixe (+/%) dans une teinte distincte du chiffre.
      */}
      <div className="hidden py-8 lg:block">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-center gap-x-[min(20.5208vw,394px)] gap-y-8 px-6 text-center text-white">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-5">
              <DesktopStatValue value={stat.value} suffix={stat.suffix} start={start} />
              <p className="max-w-[210px] text-sm font-semibold opacity-60">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MobileStatValue({ value, suffix, start }: { value: string; suffix: string; start: boolean }) {
  const display = useCountUp(parseInt(value, 10), start);
  return (
    <p className="font-sans text-[min(7.18vw,28px)] font-bold text-white">
      {String(display).padStart(value.length, "0")}
      <span className="text-[#325a87]">{suffix}</span>
    </p>
  );
}

function DesktopStatValue({ value, suffix, start }: { value: string; suffix: string; start: boolean }) {
  const display = useCountUp(parseInt(value, 10), start);
  return (
    <p className="font-mono text-5xl font-bold md:text-6xl">
      {String(display).padStart(value.length, "0")}
      <span className="text-[#325a87]">{suffix}</span>
    </p>
  );
}
