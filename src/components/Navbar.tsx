import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import logoHansD from "../assets/figma/logo-hansd.svg";
import { useContent, whatsappUrl } from "../data/content";
import { GlowButton } from "./ui/GlowButton";

const NAV_LINKS = [
  { label: "Projets", href: "#projets" },
  { label: "à propos", href: "#a-propos" },
  { label: "prestation", href: "#services" },
  { label: "galerie", href: "/galerie.html" },
  { label: "contact", href: "#contact" },
];

/**
 * Petit point sous le libellé du lien actif, pour indiquer la section en cours de lecture.
 * `layoutId` partagé entre tous les liens d'une même nav (desktop/mobile ont chacun le leur,
 * pas le même identifiant) : Motion anime automatiquement le déplacement du point d'un lien à
 * l'autre au lieu d'un saut net. `useReducedMotion` force un repositionnement instantané.
 */
function ActiveDot({ layoutId, className = "" }: { layoutId: string; className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden
      transition={reduceMotion ? { duration: 0 } : { type: "spring", bounce: 0.2, duration: 0.4 }}
      className={`size-1.5 rounded-full bg-secondary-500 ${className}`}
    />
  );
}

export function Navbar() {
  const { settings } = useContent();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Ferme le menu mobile au clic/tap en dehors du header — sans ça il reste ouvert tant qu'on
  // ne sélectionne pas explicitement un lien (même comportement que le menu déroulant des
  // filtres projets).
  useEffect(() => {
    if (!isMenuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  // Scroll-spy : observe chaque section liée depuis la nav et marque comme "active" celle qui
  // occupe la bande centrale du viewport, pour afficher le point sous la rubrique correspondante.
  useEffect(() => {
    const sections = NAV_LINKS.filter((link) => link.href.startsWith("#")).map((link) => ({
      href: link.href,
      el: document.querySelector(link.href),
    })).filter((s): s is { href: string; el: Element } => s.el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.el === entry.target);
            if (match) setActiveHref(match.href);
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((s) => observer.observe(s.el));
    return () => observer.disconnect();
  }, []);

  return (
    // bg-primary-900/70 : le header n'avait qu'un flou (backdrop-blur) sans fond propre, donc
    // au-dessus d'une section claire (la carte blanche de Contact) le logo et les liens
    // clairs devenaient illisibles sur fond clair flouté. Un fond sombre semi-transparent fixe
    // garantit un contraste correct quelle que soit la section défilée en dessous.
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 bg-primary-900/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1920px] items-center justify-between px-6 py-4 md:px-12">
        <a
          href="#"
          aria-label="Accueil"
          onClick={() => setIsMenuOpen(false)}
        >
          <img src={logoHansD} alt="Hans.D" className="h-8 w-auto" />
        </a>

        <nav className="hidden items-center gap-6 md:flex lg:gap-12">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setActiveHref(link.href)}
              className={`relative pb-3 text-sm tracking-[0.1em] uppercase transition-colors ${
                activeHref === link.href
                  ? "text-secondary-100"
                  : "text-[#a3a3a3] hover:text-secondary-100"
              }`}
            >
              {link.label}
              {/*
                Centrage par marge négative fixe (-ml-[3px], moitié des 6px de size-1.5), pas
                par `-translate-x-1/2` : `layoutId` pilote sa propre animation de position via un
                `transform` inline (projection de layout Motion), qui écraserait un `transform`
                de centrage posé en classe CSS sur le même élément.
              */}
              {activeHref === link.href && (
                <ActiveDot layoutId="nav-active-dot-desktop" className="absolute -bottom-2 left-1/2 -ml-[3px]" />
              )}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <GlowButton href={whatsappUrl(settings.whatsapp)} size="sm">
            Discutons-en
          </GlowButton>

          {/* Bascule menu mobile : les liens de nav ci-dessus disparaissent sous md, sans ce
              bouton ils seraient totalement inaccessibles sur téléphone/petite tablette. */}
          <button
            type="button"
            aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-primary-500 text-primary-50 md:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-5"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 6l12 12M18 6L6 18"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-nav"
          className="border-t border-primary-600 bg-primary-900/95 px-6 py-6 backdrop-blur-md md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => {
                    setActiveHref(link.href);
                    setIsMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3 py-3 text-sm tracking-[0.1em] uppercase transition-colors hover:bg-primary-600/40 hover:text-secondary-100 ${
                    activeHref === link.href
                      ? "text-secondary-100"
                      : "text-[#a3a3a3]"
                  }`}
                >
                  {activeHref === link.href && (
                    <ActiveDot layoutId="nav-active-dot-mobile" className="shrink-0" />
                  )}
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
