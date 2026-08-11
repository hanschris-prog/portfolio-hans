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
      <img src={icon} alt="" className="size-4" />
    </a>
  );
}
