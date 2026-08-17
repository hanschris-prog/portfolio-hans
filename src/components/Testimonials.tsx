import type { CSSProperties } from "react";
import { TESTIMONIALS } from "../data/testimonials";

function StarRating({ count = 5 }: { count?: number }) {
  return (
    <div className="flex items-center gap-0.5 text-secondary-500" aria-label={`${count} étoiles sur 5`}>
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" fill="currentColor" className="size-3.5">
          <path d="M10 1.5l2.472 5.01 5.528.803-4 3.899.944 5.508L10 14.11l-4.944 2.6.944-5.508-4-3.899 5.528-.803z" />
        </svg>
      ))}
    </div>
  );
}

function TestimonialCard({ name, role, location, quote, avatar }: (typeof TESTIMONIALS)[number]) {
  return (
    <figure className="relative flex min-h-[361px] w-[378px] max-w-full flex-col gap-3 rounded-[40px] bg-white p-6 text-text-500 shadow-xl">
      <div className="flex items-center gap-3.5">
        <img src={avatar} alt="" className="size-20 shrink-0 rounded-full object-cover" />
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
 * La rotation elle-même n'est appliquée qu'à partir de `sm:` (cf. classe sur le wrapper) : sur
 * mobile, les cartes empilées verticalement à `max-w-full` débordaient de l'écran une fois
 * pivotées — la boîte englobante d'un élément quasi plein écran tourné devient plus large que
 * l'écran lui-même, même quand l'élément non tourné tenait dedans.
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
  const missingSlots = Math.max(0, 3 - TESTIMONIALS.length);
  const totalCards = TESTIMONIALS.length + missingSlots;
  const activeDot = Math.floor((totalCards - 1) / 2);

  return (
    <section className="bg-primary-900 px-6 py-16 md:px-[170px] lg:py-24">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center gap-14">
        <h2 className="w-full font-display text-3xl font-semibold text-secondary-50 md:text-5xl">Témoignages</h2>

        <div className="flex w-full flex-col items-center gap-6">
          <div className="flex w-full flex-wrap items-center justify-center gap-8 py-6 sm:flex-nowrap">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={t.name}
                className="min-w-0 sm:[transform:rotate(var(--card-rotate))_translateY(var(--card-translate-y))]"
                style={getStackStyle(i, totalCards)}
              >
                <TestimonialCard {...t} />
              </div>
            ))}
            {Array.from({ length: missingSlots }).map((_, i) => (
              <div
                key={i}
                className="min-w-0 sm:[transform:rotate(var(--card-rotate))_translateY(var(--card-translate-y))]"
                style={getStackStyle(TESTIMONIALS.length + i, totalCards)}
              >
                <PlaceholderCard />
              </div>
            ))}
          </div>

          {/* Points de pagination — décoratifs, un par carte affichée (comme sur la maquette). */}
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
      </div>
    </section>
  );
}
