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
    <figure className="relative flex h-[361px] w-[378px] max-w-full flex-col gap-3 rounded-[40px] bg-white p-6 text-text-500 shadow-xl">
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
    <div className="flex h-[361px] w-[378px] max-w-full flex-col items-center justify-center gap-2 rounded-[40px] border-2 border-dashed border-primary-400 p-6 text-center text-primary-100/60">
      <p className="text-sm">Témoignage à venir</p>
    </div>
  );
}

export function Testimonials() {
  const missingSlots = Math.max(0, 3 - TESTIMONIALS.length);

  return (
    <section className="bg-primary-900 px-6 py-24 md:px-[170px]">
      <div className="mx-auto flex max-w-[1600px] flex-col items-center gap-14">
        <h2 className="w-full font-display text-3xl font-semibold text-secondary-50 md:text-5xl">Témoignages</h2>

        <div className="flex w-full flex-wrap items-center justify-center gap-8">
          {TESTIMONIALS.map((t) => (
            <TestimonialCard key={t.name} {...t} />
          ))}
          {Array.from({ length: missingSlots }).map((_, i) => (
            <PlaceholderCard key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
