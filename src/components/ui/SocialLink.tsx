type SocialLinkProps = {
  label: string;
  href: string;
  icon: string;
};

/** Bordered pill link used for the social links list in the hero. */
export function SocialLink({ label, href, icon }: SocialLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex w-full items-center justify-between rounded-2xl border border-primary-400 px-6 py-4 text-[#edf6ff] transition-colors hover:border-secondary-400 hover:text-secondary-400"
    >
      <span className="font-mono text-sm tracking-[0.1em] uppercase">{label}</span>
      {/*
        Les icônes (LinkedIn/WhatsApp/Instagram/Facebook) sont des SVG en fill uni ("white").
        Un <img> ne suit pas la couleur du texte au survol, donc on les rend plutôt via un masque
        CSS (bg-current + mask-image) : la couleur vient de `color` et suit automatiquement le
        hover:text-secondary-400 du lien parent, comme le texte à côté.
        En dev, Vite inline les petits SVG en data-URI brute (guillemets simples non échappés,
        ex. fill='white') — injectée sans guillemets dans url(...), ça formait un jeton CSS
        invalide et le navigateur rejetait silencieusement toute la déclaration mask-image.
        On entoure donc l'URL de guillemets doubles (absents des data-URI SVG de Figma).
      */}
      <span
        aria-hidden
        className="size-4 shrink-0 bg-current"
        style={{
          maskImage: `url("${icon}")`,
          maskRepeat: "no-repeat",
          maskPosition: "center",
          maskSize: "contain",
          WebkitMaskImage: `url("${icon}")`,
          WebkitMaskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          WebkitMaskSize: "contain",
        }}
      />
    </a>
  );
}
