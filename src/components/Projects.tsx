import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useMemo, useRef, useState, type PointerEvent, type Ref } from "react";
import { useContent } from "../data/content";
import type { SiteContent } from "../data/mergeContent";
import { useInView } from "../hooks/useInView";
import { EASE_OUT_EXPO, SplitReveal } from "./motion/SplitReveal";

function ProjectViewer({ project, onClose }: { project: SiteContent["projects"][number]; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal gère nativement la touche Échap, le piège du focus et le fond assombri.
  useEffect(() => {
    dialogRef.current?.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, []);

  const images = [project.thumbnail, ...(project.gallery ?? [])];
  const action =
    "rounded-full px-5 py-3 font-display text-sm font-medium transition-transform hover:scale-105 focus-visible:scale-105";

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label={project.title}
      className="m-auto max-h-[90dvh] w-[min(92vw,960px)] overflow-y-auto overscroll-contain rounded-[20px] bg-primary-900 p-0 text-white backdrop:bg-black/80"
    >
      <div className="flex flex-col gap-5 p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-2xl font-bold">{project.title}</p>
            <p className="text-primary-100">{project.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Fermer"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-2xl hover:bg-white/20"
          >
            ×
          </button>
        </div>
        {project.description && (
          <p className="max-w-prose whitespace-pre-line text-primary-100">{project.description}</p>
        )}
        <div className="flex flex-wrap gap-3">
          {project.documentUrl && (
            <a href={project.documentUrl} target="_blank" rel="noopener noreferrer" className={`${action} bg-white text-primary-900`}>
              Consulter le PDF
            </a>
          )}
          {project.prototypeUrl && (
            <a href={project.prototypeUrl} target="_blank" rel="noopener noreferrer" className={`${action} bg-primary-600 text-white`}>
              Ouvrir le lien
            </a>
          )}
        </div>
        {images.map((src, i) => (
          <img key={src} loading="lazy" src={src} alt={`${project.title} — visuel ${i + 1}`} className="h-auto w-full rounded-xl" />
        ))}
      </div>
    </dialog>
  );
}

/*
  Les projets ont maintenant de vrais visuels (voir src/data/projects.ts), mais pas encore de
  page de destination individuelle. Un <a href="#"> ferait juste sauter la page en haut au clic,
  déroutant pour un visiteur : on garde donc un <div> qui ne navigue nulle part, avec un overlay
  au survol qui révèle le titre, le sous-titre et la catégorie du projet.
*/
function ProjectCard({
  project,
  className = "",
  ref,
  dataIndex,
}: {
  project: SiteContent["projects"][number];
  className?: string;
  ref?: Ref<HTMLDivElement>;
  dataIndex?: number;
}) {
  // Entrée : la carte s'ouvre en cercle depuis son centre pendant que l'image dézoome. Au survol, elle
  // s'incline en 3D vers le curseur. L'observation reste sur le wrapper, jamais masqué.
  const reduceMotion = useReducedMotion();
  // Un projet avec une description, un PDF ou une galerie s'ouvre dans une fenêtre ; les autres gardent leur lien direct.
  const [isOpen, setIsOpen] = useState(false);
  const hasDetails = Boolean(project.description || project.documentUrl || project.gallery?.length);
  const delay = ((dataIndex ?? 0) % 3) * 0.12;
  const rotateX = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });

  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - rect.left) / rect.width - 0.5) * 12);
    rotateX.set((0.5 - (e.clientY - rect.top) / rect.height) * 12);
  }

  return (
    <motion.div
      ref={ref}
      layout="position"
      data-index={dataIndex}
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
    >
      <motion.div
        variants={{
          hidden: { clipPath: "circle(0% at 50% 50%)", y: 0 },
          visible: {
            clipPath: "circle(75% at 50% 50%)",
            y: 0,
            transition: { duration: 1, delay, ease: EASE_OUT_EXPO },
            transitionEnd: { clipPath: "none" },
          },
        }}
      >
        <motion.div
          onPointerMove={tilt}
          onPointerLeave={() => {
            rotateX.set(0);
            rotateY.set(0);
          }}
          style={{ rotateX, rotateY, transformPerspective: 900 }}
          className="group relative aspect-[499/491] overflow-hidden rounded-[20px]"
        >
          <motion.div
            className="size-full"
            variants={{
              hidden: { scale: 1.4 },
              visible: { scale: 1, transition: { duration: 1.4, delay, ease: EASE_OUT_EXPO } },
            }}
          >
        <img
          loading="lazy"
          src={project.thumbnail}
          alt={project.title}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
          </motion.div>
        {/*
          Sur mobile il n'y a pas de vrai :hover — le survol ne se déclenche jamais au toucher, donc
          l'overlay restait invisible en permanence. On l'affiche par défaut sous sm, et on repasse
          au comportement "révélé au survol" à partir de sm où la souris rend le hover pertinent.
          Le dégradé est aussi plus léger sous sm (photo visible en permanence, pas juste au survol) :
          à partir de sm il redevient plus sombre, comme avant, puisqu'il n'apparaît qu'au survol.
        */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-end gap-3 bg-gradient-to-t from-primary-900/70 via-primary-900/35 to-transparent p-6 opacity-100 transition-opacity duration-300 sm:from-primary-900 sm:via-primary-900/75 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <div className="space-y-1">
            <p className="font-display text-xl leading-tight font-bold text-white md:text-2xl">{project.title}</p>
            <p className="line-clamp-2 text-base text-primary-100 md:text-lg">{project.subtitle}</p>
          </div>
          <span className="w-fit rounded-full bg-white px-4 py-1.5 font-display text-sm font-medium text-primary-900">
            {project.category}
          </span>

          {/*
            À l'intérieur du panneau d'overlay (pas un frère indépendant) pour hériter de la même
            opacité : révélé au survol à partir de sm, toujours visible sur mobile. z-10 pour
            rester cliquable au-dessus du lien plein-carte ajouté plus bas (z-0) qui couvre le
            reste de la carte sur mobile — l'icône garde sa propre cible de tap, cohérente avec le
            reste de la carte qui mène au même endroit.
          */}
          {project.prototypeUrl && (
            <a
              href={project.prototypeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ouvrir le prototype de ${project.title} dans un nouvel onglet`}
              className="pointer-events-auto absolute right-4 bottom-4 z-10 flex size-10 items-center justify-center rounded-full bg-white/90 text-primary-900 shadow-md transition-transform hover:scale-105 focus-visible:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:size-11"
            >
              <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H5a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1v-3" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 4h5v5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 4.5L8 12" />
              </svg>
            </a>
          )}
        </div>

        {/*
          Sur mobile, toute la carte mène aussi au prototype (pas seulement la petite icône, trop
          précise à viser au doigt) : lien plein cadre, retiré du DOM à partir de sm (`sm:hidden`)
          où le clic reste volontairement limité à l'icône révélée au survol. z-0, sous l'icône
          (z-10), pour que celle-ci garde sa propre cible de tap plutôt que d'être recouverte.
          aria-hidden + tabIndex -1 : l'icône ci-dessus est déjà le lien accessible équivalent, ce
          calque plein cadre ne fait qu'agrandir la zone de tap au doigt, pas doublon au clavier/lecteur d'écran.
        */}
        {hasDetails && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label={`Voir le projet ${project.title}`}
            className="absolute inset-0 z-0 rounded-[20px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
          />
        )}
        {!hasDetails && project.prototypeUrl && (
          <a
            href={project.prototypeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-hidden="true"
            tabIndex={-1}
            className="absolute inset-0 z-0 sm:hidden"
          />
        )}
        </motion.div>
      </motion.div>
      {isOpen && <ProjectViewer project={project} onClose={() => setIsOpen(false)} />}
    </motion.div>
  );
}

export function Projects() {
  const { ref: titleRef, isVisible: titleVisible } = useInView<HTMLDivElement>({ threshold: 0.3 });
  const { projects: allProjects } = useContent();
  // Filtres déduits des projets présents : une catégorie sans projet n'affiche pas de grille vide.
  const filters = useMemo(() => ["Tout", ...new Set(allProjects.map((p) => p.category))], [allProjects]);
  const [filter, setFilter] = useState("Tout");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterWrapperRef = useRef<HTMLDivElement>(null);
  const projects = useMemo(
    () => (filter === "Tout" ? allProjects : allProjects.filter((p) => p.category === filter)),
    [allProjects, filter],
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [mobileActive, setMobileActive] = useState(0);

  // Ferme le menu déroulant au clic en dehors — sans ça il reste ouvert tant qu'on ne sélectionne
  // pas explicitement une option.
  useEffect(() => {
    if (!isFilterOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (filterWrapperRef.current && !filterWrapperRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isFilterOpen]);

  // Mobile : suit la carte réellement visible dans le carrousel horizontal à scroll-snap (même
  // principe que pour les témoignages) pour que les points de pagination reflètent la position de
  // scroll. Se relance à chaque changement de filtre puisque la liste de cartes change.
  useEffect(() => {
    setMobileActive(0);
    const container = scrollRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!mostVisible) return;
        const index = Number((mostVisible.target as HTMLElement).dataset.index);
        if (!Number.isNaN(index)) setMobileActive(index);
      },
      { root: container, threshold: 0.6 },
    );

    cardRefs.current.forEach((card) => card && observer.observe(card));
    return () => observer.disconnect();
  }, [projects]);

  const scrollToCard = (index: number) => {
    cardRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section id="projets" className="rounded-t-[300px] bg-primary-900 px-6 py-16 md:px-[167px] lg:py-24">
      <div className="mx-auto flex max-w-[1586px] flex-col items-center gap-14">
        <div className="flex flex-col items-center gap-8 text-center">
          <div ref={titleRef} className={`reveal space-y-3 ${titleVisible ? "is-visible" : ""}`}>
            <SplitReveal text="Projets récents" className="font-display text-3xl font-bold text-secondary-50 md:text-5xl" />
            <p className="max-w-4xl text-lg text-primary-100 max-lg:text-justify md:text-2xl">
              Mon objectif est de vous accompagner à chaque étape de votre projet, en apportant une vision créative
              complète — UX/UI Web &amp; Mobile, et Graphisme.
            </p>
          </div>

          {/* Filtres : rangée de boutons à partir de sm — en dessous, une rangée de 4 boutons
              passe à la ligne sur petit écran et prend trop de place ; un menu déroulant est
              plus compact et plus lisible sur téléphone. */}
          <div className="hidden flex-wrap justify-center gap-3 sm:flex">
            {filters.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === label}
                onClick={() => setFilter(label)}
                className={`rounded-lg px-5 py-3 font-display text-sm font-medium transition-colors md:text-base ${
                  filter === label
                    ? "bg-primary-600 text-white"
                    : "bg-primary-600/40 text-primary-100 hover:bg-primary-600/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/*
            Menu déroulant maison plutôt qu'un <select> natif : sur mobile, la liste d'options
            d'un <select> est dimensionnée par le navigateur/l'OS selon l'option la plus longue
            ("Conception d'applications"), pas par notre CSS — elle débordait de l'écran. Ici la
            largeur du panneau est garantie par `inset-x-0` sur le wrapper `relative`.
          */}
          <div ref={filterWrapperRef} className="relative w-full max-w-xs sm:hidden">
            <button
              type="button"
              onClick={() => setIsFilterOpen((open) => !open)}
              aria-expanded={isFilterOpen}
              aria-controls="project-filter-menu"
              className="flex h-11 w-full items-center justify-between rounded-lg bg-primary-600 px-5 font-display text-sm font-medium text-white"
            >
              {filter}
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                className={`size-4 shrink-0 transition-transform ${isFilterOpen ? "rotate-180" : ""}`}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 7.5l5 5 5-5" />
              </svg>
            </button>

            {isFilterOpen && (
              <ul
                id="project-filter-menu"
                aria-label="Filtrer les projets par catégorie"
                className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-lg border border-primary-500 bg-primary-600 shadow-xl"
              >
                {/*
                  "bg-primary-800" n'existe pas dans les tokens de couleur (@theme n'en définit
                  que 50/100/400/500/600/900) — la classe ne générait donc aucune règle, le panneau
                  se retrouvait sans fond et devenait invisible sur le bg-primary-900 de la section.
                  bg-primary-600 (existant, déjà utilisé pour les filtres desktop) le rend visible ;
                  l'item sélectionné passe donc à bg-primary-500 pour rester distinct du panneau.
                */}
                {filters.map((label) => (
                  <li key={label}>
                    <button
                      type="button"
                      aria-pressed={filter === label}
                      onClick={() => {
                        setFilter(label);
                        setIsFilterOpen(false);
                      }}
                      className={`block w-full px-5 py-3 text-left font-display text-sm transition-colors ${
                        filter === label
                          ? "bg-primary-500 text-white"
                          : "text-primary-100 hover:bg-primary-500/40"
                      }`}
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/*
          Mobile (< sm) : slider horizontal à défilement/snap, pour éviter d'empiler les
          cartes verticalement et allonger excessivement la page sur petit écran. À partir de
          sm, grille classique comme avant. La scrollbar native est masquée au profit des points
          de pagination ci-dessous (même pattern que le carrousel de témoignages).
        */}
        <div className="flex w-full flex-col items-center gap-6">
          <div
            ref={scrollRef}
            className="-mx-6 flex w-[calc(100%+3rem)] snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-6 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:w-full sm:snap-none sm:grid-cols-2 sm:gap-8 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
          >
            {projects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                dataIndex={i}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="w-[78vw] shrink-0 snap-center sm:w-auto sm:shrink sm:snap-align-none"
              />
            ))}
          </div>

          <div className="flex items-center gap-2 sm:hidden">
            {projects.map((project, i) => (
              <button
                key={project.id}
                type="button"
                aria-label={`Voir le projet ${i + 1}`}
                onClick={() => scrollToCard(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === mobileActive ? "w-6 bg-secondary-400" : "w-1.5 bg-primary-400"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
