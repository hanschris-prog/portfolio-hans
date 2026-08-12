import arrowRight from "../../assets/figma/arrow-right.svg";

type ArrowCtaProps = {
  children: string;
  href?: string;
  className?: string;
};

/** "En savoir plus →" link used throughout the services section. */
export function ArrowCta({ children, href = "#", className = "" }: ArrowCtaProps) {
  return (
    <a
      href={href}
      className={`group flex items-center gap-2 text-sm font-bold tracking-wide text-primary-100/70 uppercase transition-colors hover:text-secondary-400 group-hover/service:text-secondary-400 ${className}`}
    >
      {children}
      <img
        src={arrowRight}
        alt=""
        className="size-3 transition-transform group-hover:translate-x-1 group-hover/service:translate-x-1"
      />
    </a>
  );
}
