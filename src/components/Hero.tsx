import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "motion/react";
import { useRef, type ReactNode } from "react";
import { EASE_OUT_EXPO } from "./motion/SplitReveal";
import heroPortrait from "../assets/figma/hero-portrait.webp";
import iconDownload from "../assets/figma/icon-download.svg";
import iconFacebook from "../assets/figma/icon-facebook.svg";
import iconInstagram from "../assets/figma/icon-instagram.svg";
import iconLinkedin from "../assets/figma/icon-linkedin.svg";
import iconWhatsapp from "../assets/figma/icon-whatsapp.svg";
import { useContent, whatsappUrl } from "../data/content";
import { GlowButton } from "./ui/GlowButton";
import { SocialLink } from "./ui/SocialLink";
import { Typewriter } from "./ui/Typewriter";

/**
 * Cascade d'entrée (fondu + léger glissement vers le haut) pour les groupes du Hero — titre,
 * wordmark, portrait, texte, boutons mobiles. `useReducedMotion` bascule sur des variants sans
 * offset ni durée pour respecter `prefers-reduced-motion`.
 */
const REVEAL_CONTAINER: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

/**
 * `targetOpacity` : opacité finale une fois l'entrée jouée — 1 par défaut, mais le wordmark
 * "HANS DOSSOU" est un filigrane décoratif (classe Tailwind `opacity-10` d'origine) : Motion
 * pilote l'opacité en style inline, qui écraserait sinon cette classe et le rendrait plein
 * opaque au lieu de rester discret en arrière-plan.
 */
function useRevealVariants(targetOpacity = 1): Variants {
  const reduceMotion = useReducedMotion();
  return {
    hidden: reduceMotion ? { opacity: targetOpacity, y: 0 } : { opacity: 0, y: 20 },
    visible: {
      opacity: targetOpacity,
      y: 0,
      transition: reduceMotion ? { duration: 0 } : { duration: 0.4, ease: "easeOut" },
    },
  };
}

/**
 * Paragraphe + "PARLONS DE [mot]" + boutons CTA — le bloc de texte de gauche.
 * Partagé entre la mise en page mobile (flux normal) et desktop (couche absolue),
 * seul son conteneur change de positionnement selon le breakpoint.
 */
function HeroText() {
  const { settings } = useContent();

  return (
    <>
      <p className="text-left text-lg text-primary-100 md:text-2xl">
        {settings.heroText}
      </p>

      <div>
        {/*
          Figma : Manrope Regular 50px / line-height 44.5 (ratio 0.89), sur une seule ligne — les
          3 mots du Typewriter ("Créativité", "Construire", "Designer") doivent rester visibles en
          entier, jamais passer à la ligne. `flex-nowrap` (par défaut, on retire `flex-wrap`) +
          `whitespace-nowrap` empêchent le retour à la ligne ; la taille se cape à 50px via le même
          ratio vw que le reste de la composition Figma (50/1920).
        */}
        <p className="flex flex-nowrap items-baseline gap-2 font-normal text-2xl leading-[0.89] whitespace-nowrap text-primary-100 sm:text-3xl md:text-4xl lg:text-[min(2.604vw,50px)]">
          PARLONS DE
          <Typewriter
            words={settings.typewriterWords}
            className="text-primary-400 uppercase"
          />
        </p>
      </div>

      <div className="flex flex-wrap gap-[27px]">
        <GlowButton href="#contact">Discuter maintenant</GlowButton>
        <GlowButton
          href={settings.cvUrl}
          download="CV-Hans-Dossou.pdf"
          icon={<img src={iconDownload} alt="" className="size-6" />}
        >
          Télécharger mon cv
        </GlowButton>
      </div>
    </>
  );
}

/**
 * Titre "UI/UX DESIGNER". Taille fidèle au spec Figma (Chillax Semibold, 210px / 13.125rem à
 * l'échelle de référence 1920px, ratio de line-height 197.2/210 ≈ 0.939) tout en restant fluide :
 * on utilise un vw équivalent à ce ratio, plafonné à 13.125rem pour ne pas dépasser la taille
 * Figma sur les écrans plus larges que 1920px.
 */
function HeroTitle() {
  return (
    <motion.p
      aria-hidden
      variants={LETTERS}
      className="text-center font-display text-[13vw] leading-[0.939] font-semibold whitespace-nowrap uppercase md:text-[min(10.9375vw,13.125rem)]"
    >
      <Letters text="UI/UX" className="text-primary-500" /> <Letters text="DESIGNER" className="text-secondary-100" />
    </motion.p>
  );
}

const LETTERS: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.045 } } };

/** Lettres qui montent une à une depuis un masque. */
function Letters({ text, className }: { text: string; className: string }) {
  return (
    <span className={`-my-[0.08em] inline-block overflow-hidden py-[0.08em] align-bottom ${className}`}>
      {[...text].map((letter, i) => (
        <motion.span
          key={i}
          className="inline-block origin-bottom-left"
          variants={{
            hidden: { y: "120%", rotate: 12 },
            visible: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: EASE_OUT_EXPO } },
          }}
        >
          {letter}
        </motion.span>
      ))}
    </span>
  );
}

/** Le portrait se dévoile de bas en haut pendant que l'image dézoome. */
function PortraitReveal({ children, className = "size-full" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      variants={{
        hidden: { clipPath: "inset(100% 0% 0% 0%)" },
        visible: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.2, ease: EASE_OUT_EXPO } },
      }}
    >
      <motion.div
        className="size-full"
        variants={{
          hidden: { scale: 1.35 },
          visible: { scale: 1, transition: { duration: 1.6, ease: EASE_OUT_EXPO } },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Moitié du filigrane : entre par son côté. */
function wordmarkSlide(from: number): Variants {
  return { hidden: { x: from }, visible: { x: 0, transition: { duration: 1.4, ease: EASE_OUT_EXPO } } };
}

function HeroPortrait({ className = "rounded-t-full" }: { className?: string }) {
  return <img src={heroPortrait} alt="Portrait de Hans Dossou" className={`size-full object-cover ${className}`} />;
}

function HeroSocialLinks() {
  const { settings } = useContent();
  const links = [
    { label: "LinkedIn", href: settings.linkedin, icon: iconLinkedin },
    { label: "WhatsApp", href: whatsappUrl(settings.whatsapp), icon: iconWhatsapp },
    { label: "Instagram", href: settings.instagram, icon: iconInstagram },
    { label: "Facebook", href: settings.facebook, icon: iconFacebook },
  ];

  return (
    <>
      {links.map((link) => (
        <SocialLink key={link.label} {...link} />
      ))}
    </>
  );
}

export function Hero({ isLoaded }: { isLoaded: boolean }) {
  const { settings } = useContent();
  const item = useRevealVariants();
  const wordmarkItem = useRevealVariants(0.1); // filigrane décoratif, reste à opacité 10% une fois révélé

  // Léger parallax du portrait desktop pendant le scroll dans le Hero (profondeur, façon
  // Awwards) — quelques dizaines de pixels de course maximum. Porté par une COUCHE
  // supplémentaire, distincte du wrapper d'entrée (variants={item}, qui anime déjà `y`) et du
  // wrapper de centrage horizontal (classe Tailwind `lg:-translate-x-1/2`, un `transform` CSS
  // que Motion écraserait s'il portait aussi l'animation) : trois responsabilités, trois nœuds.
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const portraitParallaxY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const leftX = useTransform(scrollYProgress, [0, 1], [0, -260]);
  const rightX = useTransform(scrollYProgress, [0, 1], [0, 260]);

  return (
    <section ref={sectionRef} className="hero-section relative overflow-hidden pb-16 pt-24 md:pt-40 lg:pt-16 lg:pb-4">
      {/*
        Un seul <h1> pour toute la page : les titres visuels mobile et desktop ci-dessous sont
        deux mises en page du même texte (une seule affichée selon le breakpoint), donc rendus en
        <p aria-hidden>. Ce titre invisible porte le nom + le métier pour le référencement et les
        lecteurs d'écran.
      */}
      <h1 className="sr-only">Hans Dossou — UI/UX Designer</h1>
      {/*
        Mobile / tablette (< lg) : titre "UI/UX" / "DESIGNER" à plat sur deux lignes (même
        traitement couleur que le desktop : UI/UX en primary-500 discret, DESIGNER en
        secondary-100), suivi de la photo (350x497, coins arrondis) qui remonte legèrement par
        dessus le bas de "DESIGNER" — reproduit la même idée que le desktop (la chevelure du
        portrait passe par-dessus le bas du titre), obtenue ici en rendant le titre AVANT la
        photo dans le DOM (donc derrière elle à l'endroit où elles se chevauchent) avec une
        marge négative sur la photo, plutôt que le positionnement absolu utilisé en desktop.
        Pas de badge nom sur la photo : comme sur le desktop, "Hans DOSSOU" n'apparaît pas ici
        (le nom reste visible dans la navbar). Le paragraphe est suivi des deux CTA empilés ; les
        réseaux sociaux restent réservés au desktop. Le desktop (>= lg) garde sa composition en
        couches, inchangée.

        Cascade d'entrée (fondu + translateY, staggerChildren) sur les 4 groupes — titre,
        portrait, paragraphe, boutons — chacun héritant des variants "hidden"/"visible" du
        conteneur parent.
      */}
      <motion.div
        className="hero-mobile px-5 lg:hidden"
        initial="hidden"
        animate={isLoaded ? "visible" : "hidden"}
        variants={REVEAL_CONTAINER}
      >
        {/*
          Config Figma du calque de titre : Chillax Semibold 64px / line-height 65px (ratio
          1.0156) / letter-spacing 0 — même taille pour "UI/UX" et "DESIGNER" (seule la couleur
          les distingue, comme sur le titre desktop), fluide en vw et plafonnée à 64px.
        */}
        <motion.p
          variants={LETTERS}
          aria-hidden
          className="text-center font-display leading-[1.0156] font-semibold tracking-[0px] uppercase"
        >
          <span className="block text-[min(18.2857vw,64px)]">
            <Letters text="UI/UX" className="text-primary-500" />
          </span>
          <span className="block text-[min(18.2857vw,64px)]">
            <Letters text="DESIGNER" className="text-secondary-100" />
          </span>
        </motion.p>

        <motion.div
          variants={item}
          className="relative -mt-[4.7vw] aspect-[350/497] w-full overflow-hidden rounded-[20px]"
        >
          <PortraitReveal>
            <HeroPortrait className="" />
          </PortraitReveal>
        </motion.div>

        <motion.p
          variants={item}
          className="hero-mobile-text mt-6 max-w-full text-justify font-sans text-[15px] leading-[22px] break-words text-primary-100 [text-wrap:pretty]"
        >
          {settings.heroText}
        </motion.p>

        {/*
          Boutons restaurés, empilés l'un sous l'autre (pas côte à côte) sur mobile. size="sm"
          (padding plus compact que le défaut "md") pour les deux, afin qu'ils soient identiques
          et moins larges intérieurement.
        */}
        <motion.div variants={item} className="mt-6 flex flex-col gap-3">
          <GlowButton href="#contact" size="sm" className="w-full min-h-11">
            Discuter maintenant
          </GlowButton>
          <GlowButton
            href={settings.cvUrl}
            download="CV-Hans-Dossou.pdf"
            size="sm"
            icon={<img src={iconDownload} alt="" className="size-5" />}
            className="w-full min-h-11"
          >
            Télécharger mon cv
          </GlowButton>
        </motion.div>
      </motion.div>

      {/*
        La maquette Figma (node 211:79) n'est PAS une grille à 3 colonnes : chaque élément est
        positionné indépendamment sur un canvas de référence 1920x980 — portrait centré et collé
        en bas, réseaux sociaux en bloc flottant proche du bord droit, texte ancré à gauche.
        On reproduit ça avec une couche absolue en % (fidèle aux proportions Figma) à partir de
        lg, et on repasse en flux normal empilé en dessous.
      */}
      {/*
        Conteneur de stagger desktop : orchestre la cascade des 3 groupes explicitement animés
        (wordmark, portrait, texte) via staggerChildren. Le titre et les réseaux sociaux restent
        statiques — non listés dans les éléments à animer à l'entrée.
      */}
      <motion.div
        className="relative mx-auto mt-16 hidden w-full max-w-[1920px] lg:mt-8 lg:block lg:aspect-[1920/980]"
        initial="hidden"
        animate={isLoaded ? "visible" : "hidden"}
        variants={REVEAL_CONTAINER}
      >
        {/* Desktop (>= lg) : composition en couches, positions fidèles à Figma */}
        <div className="hidden lg:contents">
          {/*
            Titre "UI/UX DESIGNER" : dans la maquette, le haut du portrait (la chevelure) passe
            PAR-DESSUS le bas du titre — le titre est donc rendu avant le portrait dans le DOM,
            comme le wordmark, pour se retrouver derrière lui.
          */}
          <motion.div
            variants={LETTERS}
            style={reduceMotion ? undefined : { y: titleY }}
            className="lg:absolute lg:top-[-5px] lg:left-[4.6875%] lg:w-[90.625%]"
          >
            <HeroTitle />
          </motion.div>

          {/*
            Wordmark géant repositionné dans la moitié basse du portrait (y local ≈ 568-819 sur
            980), rendu AVANT le portrait dans le DOM pour qu'il passe visuellement derrière lui
            (pas de z-index nécessaire : même contexte d'empilement, l'ordre du DOM suffit).
          */}
          <motion.div
            variants={wordmarkItem}
            aria-hidden
            className="pointer-events-none font-display text-[min(13.0443vw,250.45px)] leading-none font-bold whitespace-nowrap select-none lg:absolute lg:top-[57.96%] lg:inset-x-0 lg:flex lg:justify-center lg:gap-4"
          >
            <motion.span variants={wordmarkSlide(-500)} className="text-primary-500">
              <motion.span style={reduceMotion ? undefined : { x: leftX }} className="inline-block">
                HANS
              </motion.span>
            </motion.span>
            <motion.span variants={wordmarkSlide(500)} className="text-[#e5e2e1]">
              <motion.span style={reduceMotion ? undefined : { x: rightX }} className="inline-block">
                DOSSOU
              </motion.span>
            </motion.span>
          </motion.div>

          {/*
            Portrait rendu AVANT le bloc texte : contrairement au titre/wordmark, le paragraphe et
            la ligne "PARLONS DE [mot]" doivent rester au premier plan — le mot le plus long
            ("Construire") déborde légèrement sur la zone du portrait à certaines largeurs
            d'écran, il doit donc passer PAR-DESSUS l'image, pas être masqué par elle.
          */}
          <div className="aspect-[624/938] lg:absolute lg:bottom-0 lg:left-[calc(50%+4px)] lg:w-[32.5%] lg:-translate-x-1/2">
            <motion.div variants={item} className="size-full">
              <motion.div style={reduceMotion ? undefined : { y: portraitParallaxY }} className="size-full">
                <PortraitReveal>
                  <HeroPortrait />
                </PortraitReveal>
              </motion.div>
            </motion.div>
          </div>

          <motion.div
            variants={item}
            className="lg:absolute lg:top-[30.1%] lg:left-[4.6875%] lg:w-[34.9%]"
          >
            <motion.div style={reduceMotion ? undefined : { y: textY }} className="lg:space-y-16">
              <HeroText />
            </motion.div>
          </motion.div>

          <div className="flex flex-col gap-[23px] lg:absolute lg:top-[44.64%] lg:left-[79.9%] lg:w-[14.53%] lg:-translate-y-1/2">
            <HeroSocialLinks />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
