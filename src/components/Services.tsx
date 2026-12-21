import { useContent } from "../data/content";
import type { SiteContent } from "../data/mergeContent";
import { useInView } from "../hooks/useInView";
import { ArrowCta } from "./ui/ArrowCta";
import { GlowButton } from "./ui/GlowButton";

/** Ligne de service : fondu+translateY à l'entrée dans le viewport, cascade légère par index. */
function ServiceRow({ service, index }: { service: SiteContent["services"][number]; index: number }) {
  const { ref, isVisible } = useInView<HTMLDivElement>({ threshold: 0.15 });

  return (
    <div
      ref={ref}
      className={`reveal ${isVisible ? "is-visible" : ""}`}
      style={{ transitionDelay: `${Math.min(index, 5) * 80}ms` }}
    >
      <div className="group/service rounded-xl bg-primary-400 px-6 py-10 transition-colors duration-300 hover:bg-primary-500 md:px-10">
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
            <p className="font-display text-[min(10vw,60px)] leading-[0.9] font-medium uppercase transition-colors duration-300 group-hover/service:text-secondary-400 md:text-8xl lg:text-[9vw] xl:text-[150px]">
              {service.title}
            </p>
            <p className="font-display text-xl font-semibold uppercase">{service.tag}</p>
          </div>

          <div className="flex max-w-[400px] flex-col gap-2">
            <p className="text-base text-[#bfbaad]">{service.description}</p>
            <ArrowCta href="#contact">Demander un devis</ArrowCta>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Services() {
  const { services } = useContent();
  const { ref: titleRef, isVisible: titleVisible } = useInView<HTMLHeadingElement>({ threshold: 0.3 });

  return (
    <section id="services" className="bg-primary-900 px-6 py-16 md:px-[153px] lg:py-24">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-16">
        <h2
          ref={titleRef}
          className={`reveal font-display text-3xl font-semibold text-secondary-50 md:text-5xl ${titleVisible ? "is-visible" : ""}`}
        >
          Mes services
        </h2>

        <div className="flex flex-col gap-2 overflow-hidden rounded-xl">
          {services.map((service, i) => (
            <ServiceRow key={service.number} service={service} index={i} />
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
