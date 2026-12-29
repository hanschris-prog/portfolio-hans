import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type CSSProperties } from "react";
import { useContent } from "../data/content";
import type { SiteContent } from "../data/mergeContent";
import { SplitReveal } from "./motion/SplitReveal";
import { ArrowCta } from "./ui/ArrowCta";
import { GlowButton } from "./ui/GlowButton";

/** Carte de service : reste collée en haut et rétrécit quand la suivante la recouvre. */
function ServiceRow({
  service,
  index,
  total,
  progress,
}: {
  service: SiteContent["services"][number];
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.04]);

  return (
    <div className="stack-card" style={{ "--stack-index": index } as CSSProperties}>
      <motion.div style={{ scale }} className="origin-top">
      <div className="group/service overflow-hidden rounded-2xl bg-primary-400 shadow-[0px_-12px_32px_rgba(0,0,0,0.35)] px-6 py-10 transition-colors duration-300 hover:bg-primary-500 md:px-10">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-baseline">
          <div className="flex flex-col items-start gap-6 text-[#f5ede0] md:gap-12">
            <p className="text-2xl font-semibold opacity-40">{service.number}</p>
            {/*
              text-6xl (60px fixe) ne s'adapte pas en dessous de md : les titres longs
              ("Applications", "Intégration IA") dépassaient la largeur de la carte et se
              faisaient couper net par l'overflow-hidden du conteneur de cartes. Fluide en
              vw jusqu'à md, plafonné à 60px (la taille fixe d'origine, sûre à partir de la
              largeur tablette où le padding de carte grandit aussi).
            */}
            <p className="font-display text-[min(10vw,60px)] leading-[0.9] font-medium uppercase transition-colors duration-300 group-hover/service:text-secondary-400 md:text-8xl lg:text-[7.4vw] xl:text-[min(7.6vw,140px)]">
              {service.title}
            </p>
            <p className="font-display text-xl font-semibold uppercase">{service.tag}</p>
          </div>

          <div className="flex max-w-[400px] flex-col gap-2 md:w-[300px] md:shrink-0">
            <p className="text-base text-[#bfbaad]">{service.description}</p>
            <ArrowCta href="#contact">Demander un devis</ArrowCta>
          </div>
        </div>
      </div>
      </motion.div>
    </div>
  );
}

export function Services() {
  const { services } = useContent();
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start start", "end end"] });

  return (
    <section id="services" className="bg-primary-900 px-6 py-16 md:px-[153px] lg:py-24">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-16">
        <SplitReveal text="Mes services" className="font-display text-3xl font-semibold text-secondary-50 md:text-5xl" />

        <div ref={listRef} className="flex flex-col gap-4">
          {services.map((service, i) => (
            <ServiceRow
              key={service.number}
              service={service}
              index={i}
              total={services.length}
              progress={scrollYProgress}
            />
          ))}
        </div>

        <div className="flex flex-col items-start gap-8 rounded-[30px] bg-white p-8 drop-shadow-[0px_18px_18px_rgba(26,35,46,0.07)] md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p className="font-display text-2xl font-semibold text-secondary-500 md:text-3xl">
              Besoin d'un service ?
            </p>
            <p className="text-lg font-medium text-primary-400 md:text-xl">Obtenez un devis gratuitement.</p>
          </div>
          <GlowButton href="#contact" size="sm">
            Devis gratuits
          </GlowButton>
        </div>
      </div>
    </section>
  );
}
