import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useContent } from "../data/content";
import type { SiteContent } from "../data/mergeContent";
import { useInView } from "../hooks/useInView";

function StarRating({ count = 5 }: { count?: number }) {
  return (
    <div className="flex items-center gap-0.5 text-secondary-500" role="img" aria-label={`${count} étoiles sur 5`}>
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" fill="currentColor" className="size-3.5">
          <path d="M10 1.5l2.472 5.01 5.528.803-4 3.899.944 5.508L10 14.11l-4.944 2.6.944-5.508-4-3.899 5.528-.803z" />
        </svg>
      ))}
    </div>
  );
}

function TestimonialCard({ name, role, location, quote, avatar }: SiteContent["testimonials"][number]) {
  return (
    <figure className="relative flex min-h-[361px] w-[378px] max-w-full flex-col gap-3 rounded-[40px] bg-white p-6 text-text-500 shadow-xl">
      <div className="flex items-center gap-3.5">
        <img loading="lazy" src={avatar} alt="" className="size-20 shrink-0 rounded-full object-cover" />
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-bold text-primary-500">{name}</span>
          <span className="text-[10px] text-text-500">{role}</span>
          <StarRating />
        </figcaption>
      </div>
      <blockquote className="text-sm leading-relaxed">“{quote}”</blockquote>
      <span className="mt-auto w-fit rounded-full bg-secondary-400 px-6 py-2.5 text-xs text-white">{location}</span>
    </figure>
  );
}

function PlaceholderCard() {
  return (
    <div className="flex min-h-[361px] w-[378px] max-w-full flex-col items-center justify-center gap-2 rounded-[40px] border-2 border-dashed border-primary-400 p-6 text-center text-primary-100/60">
      <p className="text-sm">Témoignage à venir</p>
    </div>
  );
}

/**
 * Figma : les cartes ne sont pas alignées à plat côte à côte — elles forment une pile
 * éventail. La carte centrale reste droite et passe devant ; les cartes latérales pivotent
 * vers l'extérieur et redescendent légèrement derrière elle. Calculé dynamiquement (nombre de
 * cartes variable) donc via des custom properties CSS plutôt qu'une classe Tailwind arbitraire
 * (dont la valeur ne serait connue qu'à l'exécution, donc jamais générée au build).
 *
 * Cette pile n'est utilisée qu'à partir de `sm:` — sur mobile, on bascule sur un carrousel
 * horizontal à scroll-snap (une carte à la fois, cf. plus bas), la pile pivotée n'y ayant pas
 * sa place.
 */
function getStackStyle(index: number, total: number): CSSProperties {
  const mid = (total - 1) / 2;
  const offset = index - mid; // négatif à gauche du centre, positif à droite, 0 au centre
  const rotate = offset * 6; // degrés — cartes latérales pivotées vers l'extérieur
  const translateY = Math.abs(offset) * 22; // px — cartes latérales plus basses, en retrait
  return {
    "--card-rotate": `${rotate}deg`,
    "--card-translate-y": `${translateY}px`,
    zIndex: Math.round(10 + total - Math.abs(offset)), // carte centrale au-dessus
  } as CSSProperties;
}

export function Testimonials() {
  const { testimonials } = useContent();
  // Reveal appliqué au conteneur de section entier, pas carte par carte : les cartes de la pile
  // desktop ont déjà leur propre `transform` inline (rotate + translateY, effet éventail) —
  // ajouter un second transform de reveal par carte l'écraserait.
  const { ref: revealRef, isVisible } = useInView<HTMLDivElement>({ threshold: 0.1 });

  // Emplacement "carte à venir" désactivé pour l'instant : on masque la 3e place tant qu'il
  // n'y a que 2 témoignages réels. Dès qu'un 3e sera ajouté, il prendra sa place
  // naturellement (repasser à `Math.max(0, 3 - testimonials.length)` pour réafficher un espace réservé).
  const missingSlots = 0;
  const totalCards = testimonials.length + missingSlots;
  const activeDot = Math.floor((totalCards - 1) / 2); // pile desktop : point central, décoratif

  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [mobileActive, setMobileActive] = useState(0);

  // Mobile : suit la carte réellement visible dans le carrousel horizontal à scroll-snap
  // pour que les points de pagination reflètent la position de scroll, pas une valeur figée.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!mostVisible) return;
        const index = Number((mostVisible.target as HTMLElement).dataset.index);
        if (!Number.isNaN(index)) setMobileActive(index);
      },
      { root: container, threshold: 0.6 },
    );

    cardRefs.current.forEach((card) => card && observer.observe(card));
    return () => observer.disconnect();
  }, [testimonials]);

  const scrollToCard = (index: number) => {
    cardRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const mobileItems = [
    ...testimonials.map((t) => <TestimonialCard key={t.name} {...t} />),
    ...Array.from({ length: missingSlots }).map((_, i) => <PlaceholderCard key={`placeholder-${i}`} />),
  ];

  if (testimonials.length === 0) return null;

  return (
    <section className="bg-primary-900 px-6 py-16 md:px-[170px] lg:py-24">
      <div
        ref={revealRef}
        className={`reveal mx-auto flex w-full max-w-[1600px] flex-col items-center gap-14 ${isVisible ? "is-visible" : ""}`}
      >
        <h2 className="w-full font-display text-3xl font-semibold text-secondary-50 md:text-5xl">Témoignages</h2>

        {/* Desktop / tablette : pile éventail statique */}
        <div className="hidden w-full flex-col items-center gap-6 sm:flex">
          <div className="flex w-full flex-nowrap items-center justify-center gap-8 py-6">
            {testimonials.map((t, i) => (
              <div
                key={t.name}
                className="min-w-0 [transform:rotate(var(--card-rotate))_translateY(var(--card-translate-y))]"
                style={getStackStyle(i, totalCards)}
              >
                <TestimonialCard {...t} />
              </div>
            ))}
            {Array.from({ length: missingSlots }).map((_, i) => (
              <div
                key={i}
                className="min-w-0 [transform:rotate(var(--card-rotate))_translateY(var(--card-translate-y))]"
                style={getStackStyle(testimonials.length + i, totalCards)}
              >
                <PlaceholderCard />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2" aria-hidden>
            {Array.from({ length: totalCards }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === activeDot ? "w-6 bg-secondary-400" : "w-1.5 bg-primary-400"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Mobile : carrousel horizontal à scroll-snap, une carte à la fois */}
        <div className="flex w-full flex-col items-center gap-6 sm:hidden">
          <div
            ref={scrollRef}
            className="flex w-full snap-x snap-mandatory items-stretch gap-6 overflow-x-auto overscroll-x-contain scroll-smooth py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {mobileItems.map((item, i) => (
              <div
                key={i}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                data-index={i}
                className="flex w-full shrink-0 snap-center justify-center"
              >
                {item}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {Array.from({ length: totalCards }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Voir le témoignage ${i + 1}`}
                onClick={() => scrollToCard(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === mobileActive ? "w-6 bg-secondary-400" : "w-1.5 bg-primary-400"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
