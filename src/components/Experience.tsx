import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import profilePhoto from "../assets/figma/profile-photo.webp";
import iconDownload from "../assets/figma/icon-download.svg";
import { useContent } from "../data/content";
import { EASE_OUT_EXPO, SplitReveal } from "./motion/SplitReveal";
import { GlowButton } from "./ui/GlowButton";

/**
 * "Expériences Professionnelles" : timeline horizontale (desktop) avec ligne
 * de progression + points, badges de durée, et carte CTA de téléchargement
 * du CV — reconstruite depuis le node Figma "experience-timeline-redesign".
 */
export function Experience() {
  const { experiences, settings } = useContent();
  // La ligne de progression suit le scroll : le parcours "se construit" au rythme de la lecture.
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 75%"] });
  const lineScale = useSpring(useTransform(scrollYProgress, [0, 1], [0, 0.77]), { stiffness: 90, damping: 24 });

  return (
    <section id="a-propos" className="bg-primary-900 px-6 py-16 md:px-[167px] lg:py-24">
      <div className="mx-auto flex max-w-[1586px] flex-col gap-14">
        <div>
          <p className="font-mono text-sm font-semibold tracking-[0.2em] text-secondary-500 uppercase">Parcours</p>
          <SplitReveal
            text="Expériences Professionnelles"
            className="mt-4 font-display text-3xl font-bold text-secondary-50 md:text-5xl"
          />
        </div>

        <div ref={ref} className="flex flex-col gap-8">
          {/* points + ligne de progression — décoratifs, desktop uniquement */}
          <div className="hidden sm:grid sm:grid-cols-3 sm:gap-10">
            {experiences.slice(0, 3).map((item) => (
              <motion.span
                key={`${item.role}-${item.period}`}
                aria-hidden
                className="size-2.5 rounded-full bg-secondary-500"
                initial={{ scale: 0 }}
                whileInView={{ scale: [0, 2.2, 1] }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 * experiences.indexOf(item) }}
              />
            ))}
          </div>
          <div className="relative hidden h-px bg-primary-600 sm:block" aria-hidden>
            <motion.div className="absolute inset-0 h-px origin-left bg-secondary-500" style={{ scaleX: lineScale }} />
          </div>

          <ol className="grid grid-cols-1 gap-10 sm:grid-cols-3">
            {experiences.map((item) => (
              <motion.li
                key={`${item.role}-${item.period}`}
                className="flex flex-col gap-4"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, delay: 0.15 * experiences.indexOf(item), ease: EASE_OUT_EXPO }}
              >
                <span className="h-1.5 w-10 rounded-full bg-secondary-500 sm:hidden" aria-hidden />
                {/*
                  Mobile (< sm) uniquement : logo affiché sur la ligne du badge de durée, pour
                  que chaque logo reste rattaché sans ambiguïté à SON expérience — en une seule
                  colonne empilée, la rangée de logos séparée plus bas perdait toute
                  correspondance visuelle avec les entrées (elle ne s'alignait plus par colonne
                  comme à partir de sm). À partir de sm, la rangée de logos ci-dessous suffit
                  (l'alignement de colonne fait le lien), donc pas de doublon ici.
                */}
                <div className="flex items-center gap-16">
                  <span className="w-fit rounded-full border border-secondary-500 px-3 py-1 text-xs font-medium text-secondary-500">
                    {item.duration}
                  </span>
                  {/*
                    Écart badge → logo uniforme sur les 3 cartes : gap-10 est posé sur le
                    conteneur flex commun (badge + wrapper du logo), donc l'écart mesuré jusqu'au
                    bord du wrapper est identique partout, quelle que soit la taille propre à
                    chaque logo (cf. logoHeightClass pour KPS Groupe, plus grand car son ratio
                    861x356 très plat le fait paraître petit à hauteur égale avec les autres).
                  */}
                  <span className="shrink-0 sm:hidden">
                    {item.onLightCard ? (
                      <span className="flex w-fit items-center rounded-md bg-white p-1.5">
                        <img loading="lazy" src={item.logo} alt={item.logoAlt} className="h-7 w-auto object-contain" />
                      </span>
                    ) : (
                      <img
                        loading="lazy"
                        src={item.logo}
                        alt={item.logoAlt}
                        className={`${item.largeLogo ? "h-16" : "h-9"} w-auto object-contain opacity-90`}
                      />
                    )}
                  </span>
                </div>
                <p className="font-display text-lg font-semibold text-secondary-50 md:text-xl">{item.role}</p>
                <div className="space-y-1.5">
                  <p className="text-sm text-primary-100/60">{item.period}</p>
                  <p className="text-sm text-primary-100/70">{item.description}</p>
                </div>
              </motion.li>
            ))}
          </ol>

          {/*
            Figma : les 3 logos partagent la même largeur (296px sur le canevas de référence
            1920px, soit 296/1920 = 15.417vw), avec chacun sa propre hauteur selon son propre
            ratio — d'où un dimensionnement par largeur (w-auto sur la hauteur), pas l'inverse.
            À partir de sm uniquement : sur mobile le logo est déjà affiché sur la ligne de
            période de chaque entrée (cf. ci-dessus), donc pas dupliqué ici.
          */}
          <div className="hidden items-center gap-8 sm:grid sm:grid-cols-3">
            {experiences.map((item) =>
              item.onLightCard ? (
                <span key={item.logoAlt} className="w-fit rounded-lg bg-white p-2">
                  <img
                    loading="lazy"
                    src={item.logo}
                    alt={item.logoAlt}
                    className="h-auto w-[min(15.417vw,296px)] object-contain"
                  />
                </span>
              ) : (
                <img
                  loading="lazy"
                  key={item.logoAlt}
                  src={item.logo}
                  alt={item.logoAlt}
                  className="h-auto w-[min(15.417vw,296px)] object-contain object-left opacity-90"
                />
              ),
            )}
          </div>
        </div>

        {/*
          Mobile (< sm) : carte verticale — grande photo pleine largeur en haut, texte, puis
          bouton pleine largeur — plutôt que la version desktop (petit avatar rond + texte sur
          une ligne, bouton à côté). Photo provisoire (profilePhoto, celle déjà utilisée en
          rond) : à remplacer si une photo dédiée à ce format portrait est fournie.
        */}
        <div className="flex flex-col items-stretch gap-5 overflow-hidden rounded-[24px] bg-white p-4 drop-shadow-xl sm:hidden">
          <img loading="lazy" src={profilePhoto} alt="Hans Dossou" className="aspect-5/6 w-full rounded-2xl object-cover grayscale" />
          <div className="space-y-2">
            <p className="font-display text-xl font-semibold text-primary-500">Intéressé.e par mon profil ?</p>
            <p className="text-sm text-primary-400">
              Télécharger la version pdf de mon Curriculum Vitae pour en savoir plus sur mes expériences et mes
              compétences.
            </p>
          </div>
          <GlowButton
            href={settings.cvUrl}
            download="CV-Hans-Dossou.pdf"
            className="w-full min-h-11"
            icon={<img loading="lazy" src={iconDownload} alt="" className="size-4" />}
          >
            Télécharger mon cv
          </GlowButton>
        </div>

        {/* Desktop/tablette (>= sm) : version horizontale inchangée. */}
        <div className="hidden items-center gap-6 rounded-[24px] bg-white p-6 drop-shadow-xl sm:flex sm:justify-between sm:gap-8">
          <div className="flex items-center gap-4">
            <img
              loading="lazy"
              src={profilePhoto}
              alt="Hans Dossou"
              className="size-14 shrink-0 rounded-full object-cover grayscale"
            />
            <div>
              <p className="font-display text-lg font-semibold text-primary-500">Intéressé.e par mon profil ?</p>
              <p className="max-w-[420px] text-sm text-primary-400">
                Télécharger la version pdf de mon Curriculum Vitae pour en savoir plus sur mes expériences et mes
                compétences.
              </p>
            </div>
          </div>
          <GlowButton
            href={settings.cvUrl}
            download="CV-Hans-Dossou.pdf"
            size="sm"
            icon={<img loading="lazy" src={iconDownload} alt="" className="size-4" />}
          >
            Télécharger mon cv
          </GlowButton>
        </div>
      </div>
    </section>
  );
}
