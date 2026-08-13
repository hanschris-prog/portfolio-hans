import ellipseDot from "../assets/figma/ellipse-dot.svg";

const SKILLS = [
  "UX Research",
  "UX Design",
  "Figma",
  "Design mobile",
  "Claude AI",
  "Photoshop",
  "Illustrator",
  "Design system",
  "Prompt Engineering",
  "Identité visuelle",
  "Branding",
  "UI Design",
];

function Pill({ label }: { label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-primary-500 px-3 py-1.5 text-sm font-medium text-primary-50 whitespace-nowrap">
      <img src={ellipseDot} alt="" className="size-2" />
      {label}
    </span>
  );
}

/** Infinite horizontally-scrolling strip of skill/tool tags. */
export function SkillsMarquee() {
  return (
    <div className="w-full max-w-full overflow-x-hidden border-y border-primary-600 bg-primary-900 py-5">
      <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
        {[...SKILLS, ...SKILLS].map((skill, i) => (
          <Pill key={`${skill}-${i}`} label={skill} />
        ))}
      </div>
    </div>
  );
}
