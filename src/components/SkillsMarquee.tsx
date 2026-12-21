import ellipseDot from "../assets/figma/ellipse-dot.svg";
import { useContent } from "../data/content";

function Pill({ label, hidden = false }: { label: string; hidden?: boolean }) {
  return (
    <span aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-1.5 rounded-full border border-primary-500 px-3 py-1.5 text-sm font-medium text-primary-50 whitespace-nowrap">
      <img src={ellipseDot} alt="" className="size-2" />
      {label}
    </span>
  );
}

/** Infinite horizontally-scrolling strip of skill/tool tags. */
export function SkillsMarquee() {
  const { skills } = useContent();
  return (
    <div className="w-full max-w-full overflow-x-hidden border-y border-primary-600 bg-primary-900 py-5">
      <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
        {/* La 2e copie ne sert qu'à boucler visuellement le défilement : masquée aux lecteurs
            d'écran pour que la liste de compétences ne soit pas lue deux fois. */}
        {[...skills, ...skills].map((skill, i) => (
          <Pill key={`${skill}-${i}`} label={skill} hidden={i >= skills.length} />
        ))}
      </div>
    </div>
  );
}
