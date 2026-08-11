import type { ReactNode } from "react";

type GlowButtonProps = {
  children: ReactNode;
  href?: string;
  icon?: ReactNode;
  size?: "sm" | "md";
  className?: string;
  download?: boolean | string;
};

/**
 * Pill-shaped CTA button with a soft radial glow + drop shadow, matching the
 * "Discuter maintenant" / "Télécharger mon cv" buttons in the Figma hero.
 */
export function GlowButton({
  children,
  href = "#",
  icon,
  size = "md",
  className = "",
  download,
}: GlowButtonProps) {
  const sizing = size === "md" ? "gap-2 px-6 py-3.5 text-base" : "gap-1.5 px-4 py-2 text-sm";

  return (
    <a
      href={href}
      download={download}
      className={`group relative flex items-center justify-center ${sizing} shrink-0 overflow-hidden rounded-full bg-primary-600 font-medium text-white shadow-[2px_20px_34px_0px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full opacity-70"
        style={{
          background:
            "radial-gradient(120% 160% at 32% 20%, rgba(171,178,186,0.5), rgba(128,139,151,0.35) 35%, rgba(255,255,255,0) 70%)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_-2px_-3px_4px_0px_rgba(255,255,255,0.15)]"
      />
      <span className="relative">{children}</span>
      {icon && <span className="relative shrink-0">{icon}</span>}
    </a>
  );
}
