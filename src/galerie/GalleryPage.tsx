import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import logoHansD from "../assets/figma/logo-hansd.svg";
import { useContent } from "../data/content";
import { createGallery, type Gallery } from "./scene";
import { CATEGORIES, PER_ROOM, filterWorks, galleryWorks, projectNames, roomCount, type Work } from "./works";

const pill = "rounded-full bg-primary-900/85 px-4 py-2 text-sm whitespace-nowrap text-secondary-50 disabled:opacity-30";
const gold = "rounded-full bg-secondary-500 px-5 py-2.5 text-sm font-bold whitespace-nowrap text-primary-900";

function Chips({ value, onChange, className = "" }: { value: string | null; onChange: (c: string | null) => void; className?: string }) {
  return (
    <div className={`flex gap-1.5 ${className}`}>
      {[null, ...CATEGORIES].map((c) => (
        <button
          key={c ?? "tout"}
          type="button"
          aria-pressed={value === c}
          onClick={() => onChange(c)}
          className={`${pill} aria-pressed:bg-secondary-50 aria-pressed:font-bold aria-pressed:text-primary-900`}
        >
          {c ?? "Tout"}
        </button>
      ))}
    </div>
  );
}

function ProjectSelect({ names, value, onChange }: { names: string[]; value: string; onChange: (p: string) => void }) {
  if (!names.length) return null;
  return (
    <select aria-label="Choisir un projet" value={value} onChange={(e) => onChange(e.target.value)} className={`${pill} max-w-[14rem]`}>
      <option value="">Tous les projets</option>
      {names.map((name) => (
        <option key={name} value={name}>{name}</option>
      ))}
    </select>
  );
}

export function GalleryPage() {
  const { projects } = useContent();
  // `undefined` : réponse attendue ; `null` : API indisponible.
  const [answer, setAnswer] = useState<unknown>(undefined);
  const [category, setCategory] = useState<string | null>(null);
  const [project, setProject] = useState("");
  const [room, setRoom] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  const [no3d, setNo3d] = useState(false);
  const [zoomed, setZoomed] = useState<Work | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const gallery = useRef<Gallery | null>(null);
  // Position de la visite guidée, et œuvre à rejoindre une fois la salle montrée.
  const step = useRef(-1);
  const pending = useRef<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/galerie", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then(setAnswer)
      .catch(() => {
        if (!controller.signal.aborted) setAnswer(null);
      });
    return () => controller.abort();
  }, []);

  const loaded = answer !== undefined;
  const all = useMemo(() => (loaded ? galleryWorks(answer, projects) : []), [loaded, answer, projects]);
  const list = useMemo(() => filterWorks(all, category, "", project), [all, category, project]);
  const names = useMemo(() => projectNames(all), [all]);
  const rooms = roomCount(list.length);
  const shown = useMemo(() => list.slice(room * PER_ROOM, room * PER_ROOM + PER_ROOM), [list, room]);

  useEffect(() => {
    try {
      gallery.current = createGallery(host.current!, (index) => {
        if (index !== null) step.current = index;
        setSelected(index);
      });
    } catch {
      setNo3d(true);
    }
    return () => {
      gallery.current?.dispose();
      gallery.current = null;
    };
  }, []);

  useEffect(() => {
    gallery.current?.show(shown);
    if (pending.current !== null) {
      gallery.current?.view(pending.current);
      pending.current = null;
    }
  }, [shown]);

  const restart = useCallback(() => {
    step.current = -1;
    setSelected(null);
    gallery.current?.reset();
  }, []);

  function goRoom(next: number) {
    setRoom((next + rooms) % rooms);
    restart();
  }

  function goCategory(next: string | null) {
    setCategory(next);
    setRoom(0);
    restart();
  }

  /** Un projet se regarde en entier, tous types confondus. */
  function goProject(next: string) {
    setProject(next);
    goCategory(null);
  }

  /** Visite guidée : œuvre après œuvre, puis salle suivante. */
  function tour(direction: 1 | -1) {
    let next = step.current < 0 && direction < 0 ? shown.length - 1 : step.current + direction;
    if (next >= 0 && next < shown.length) {
      gallery.current?.view(next);
      step.current = next;
      return;
    }
    const nextRoom = (room + direction + rooms) % rooms;
    next = direction > 0 ? 0 : (nextRoom === rooms - 1 ? list.length - nextRoom * PER_ROOM : PER_ROOM) - 1;
    step.current = next;
    setSelected(null);
    if (nextRoom === room) gallery.current?.view(next);
    else {
      pending.current = next;
      setRoom(nextRoom);
    }
  }

  function pick(work: Work) {
    // Choisie depuis le mur, l'œuvre peut être hors du filtre en cours.
    let within = list;
    if (!list.includes(work)) {
      within = all;
      setCategory(null);
      setProject("");
    }
    setGridOpen(false);
    if (no3d) return setZoomed(work);
    setEntered(true);
    const index = within.indexOf(work);
    const target = Math.floor(index / PER_ROOM);
    step.current = index % PER_ROOM;
    if (target === room && within === list) gallery.current?.view(step.current);
    else {
      pending.current = step.current;
      setRoom(target);
    }
  }

  const work = selected === null ? null : shown[selected];
  const overlay = gridOpen || no3d || zoomed !== null;

  return (
    <main className="fixed inset-0 overflow-hidden bg-primary-900 text-secondary-50">
      <h1 className="sr-only">La galerie de Hans Dossou</h1>

      <div inert={overlay || !entered}>
        <div ref={host} className="fixed inset-0" />
        <div className="pointer-events-none fixed inset-x-0 top-0 flex items-center justify-between gap-2 p-3 *:pointer-events-auto">
          <a href="/" className={`${pill} flex items-center`} aria-label="Retour au portfolio">
            <img src={logoHansD} alt="" className="h-5 w-auto" />
          </a>
          <div className="flex gap-2">
            <button type="button" className={pill} onClick={() => setGridOpen(true)}>▦ Tout voir</button>
            <button type="button" className={pill} onClick={restart}>Entrée</button>
          </div>
        </div>
        <div className="fixed inset-x-0 top-16 flex flex-col items-center gap-2">
          <Chips value={category} onChange={goCategory} className="w-full justify-center-safe overflow-x-auto px-3 pb-1 [scrollbar-width:none]" />
          <ProjectSelect names={names} value={project} onChange={goProject} />
        </div>

        {([-1, 1] as const).map((direction) => (
          <button
            key={direction}
            type="button"
            aria-label={direction < 0 ? "Aller à gauche" : "Aller à droite"}
            className={`${pill} fixed top-1/2 size-13 -translate-y-1/2 touch-none px-0 text-xl select-none [-webkit-touch-callout:none] ${direction < 0 ? "left-2.5" : "right-2.5"}`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              gallery.current?.strafe(direction);
            }}
            onPointerUp={() => gallery.current?.strafe(0)}
            onLostPointerCapture={() => gallery.current?.strafe(0)}
            onContextMenu={(e) => e.preventDefault()}
            // Activation au clavier (Entrée / Espace) : un petit pas de côté.
            onClick={(e) => e.detail === 0 && gallery.current?.step(direction * 0.6)}
          >
            {direction < 0 ? "◀" : "▶"}
          </button>
        ))}

        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(14px+env(safe-area-inset-bottom))] flex flex-col items-center gap-3 px-3">
          {work && (
            <div aria-live="polite" className="pointer-events-auto w-full max-w-md rounded-2xl border border-primary-500 bg-primary-900/90 px-4 py-3 text-center">
              <p className="font-bold">{work.title}</p>
              <p className="text-sm text-secondary-400">{[work.project, work.category, work.year].filter(Boolean).join(" · ")}</p>
              {work.description && <p className="mt-1 text-sm text-primary-100">{work.description}</p>}
              <button type="button" className={`${pill} mt-2 underline`} onClick={() => setZoomed(work)}>Voir en grand</button>
              {work.project && work.project !== project && (
                <button type="button" className={`${pill} mt-2 underline`} onClick={() => goProject(work.project!)}>Tout le projet</button>
              )}
            </div>
          )}
          <div className="pointer-events-auto flex items-center justify-center gap-2">
            {rooms > 1 && (
              <div className="flex items-center rounded-full bg-primary-900/85 text-sm whitespace-nowrap">
                <button type="button" aria-label="Salle précédente" className="px-3 py-2" onClick={() => goRoom(room - 1)}>‹</button>
                Salle {room + 1} / {rooms}
                <button type="button" aria-label="Salle suivante" className="px-3 py-2" onClick={() => goRoom(room + 1)}>›</button>
              </div>
            )}
            <button type="button" aria-label="Œuvre précédente" className={pill} disabled={!shown.length} onClick={() => tour(-1)}>←</button>
            <button type="button" className={gold} disabled={!shown.length} onClick={() => tour(1)}>
              {selected === null ? "Visite guidée →" : "Suivante →"}
            </button>
          </div>
          {loaded && !shown.length && <p className={pill}>Aucun visuel dans cette catégorie pour l’instant.</p>}
        </div>
      </div>

      {!entered && !no3d && (
        <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-primary-900/90 p-6 text-center">
          <p className="font-display text-5xl font-semibold md:text-7xl">La Galerie</p>
          <p className="max-w-md leading-relaxed text-primary-100">
            Glisse pour regarder autour de toi. Touche le sol pour avancer, une œuvre pour t’en approcher.
          </p>
          <p className="max-w-md text-sm text-primary-400">
            Ordinateur : molette pour avancer, flèches ou ZQSD pour marcher, A et E pour tourner.
          </p>
          <button
            type="button"
            className={gold}
            disabled={!loaded}
            onClick={() => {
              setEntered(true);
              gallery.current?.reset();
            }}
          >
            {loaded ? "Entrer dans la galerie" : "Préparation de la salle…"}
          </button>
          <a href="/" className="text-sm underline">Retour au portfolio</a>
        </div>
      )}

      {(gridOpen || no3d) && loaded && (
        <AllWorks works={all} initial={category} initialProject={project} onPick={pick} onClose={no3d ? null : () => setGridOpen(false)} inert={zoomed !== null} />
      )}

      {zoomed && <Zoom work={zoomed} onClose={() => setZoomed(null)} />}
    </main>
  );
}

/** Mur « Tout voir » : toutes les œuvres en grille, avec filtres et recherche. */
function AllWorks({ works, initial, initialProject, onPick, onClose, inert }: {
  works: Work[]; initial: string | null; initialProject: string; onPick: (w: Work) => void; onClose: (() => void) | null; inert: boolean;
}) {
  const [category, setCategory] = useState(initial);
  const [query, setQuery] = useState("");
  const [project, setProject] = useState(initialProject);
  const found = filterWorks(works, category, query, project);
  return (
    <div inert={inert} className="fixed inset-0 z-10 flex flex-col bg-primary-900">
      <header className="flex flex-wrap items-center gap-2 border-b border-primary-500 p-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Chercher un visuel…"
          aria-label="Chercher un visuel"
          className="min-w-40 flex-1 rounded-full border border-primary-500 px-4 py-2 text-base"
        />
        {onClose ? (
          <button type="button" className={pill} onClick={onClose}>Fermer ✕</button>
        ) : (
          <a href="/" className={pill}>Retour au portfolio</a>
        )}
        <Chips value={category} onChange={setCategory} className="w-full flex-wrap" />
        <ProjectSelect names={projectNames(works)} value={project} onChange={setProject} />
      </header>
      {/* `loading="lazy"` : seules les vignettes proches de l'écran sont téléchargées. */}
      <ul className="grid flex-1 grid-cols-[repeat(auto-fill,minmax(150px,1fr))] content-start gap-2.5 overflow-y-auto overscroll-contain p-3">
        {found.map((w) => (
          <li key={w.id}>
            <button type="button" onClick={() => onPick(w)} className="w-full rounded-2xl bg-primary-600 p-2 text-left">
              <img src={w.thumbnail} alt="" loading="lazy" decoding="async" className="aspect-square w-full rounded-lg bg-primary-900 object-contain" />
              <span className="block truncate px-0.5 pt-1.5 text-sm">{w.title}</span>
            </button>
          </li>
        ))}
        {!found.length && <li className="col-span-full py-10 text-center text-primary-100">Aucun visuel trouvé.</li>}
      </ul>
    </div>
  );
}

function Zoom({ work, onClose }: { work: Work; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  // Taille réelle : pour juger les détails, on fait défiler l'image.
  const [actual, setActual] = useState(false);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={work.title} className="fixed inset-0 z-20 flex flex-col items-center gap-3 bg-primary-900/97 p-3">
      <button ref={close} type="button" className={`${pill} self-end`} onClick={onClose}>Fermer ✕</button>
      <div className="flex min-h-0 w-full flex-1 overflow-auto">
        <button
          type="button"
          aria-label={actual ? "Ajuster à l’écran" : "Voir en taille réelle"}
          onClick={() => setActual(!actual)}
          className={actual ? "m-auto shrink-0 cursor-zoom-out" : "size-full cursor-zoom-in"}
        >
          <img src={work.image} alt={work.title} className={actual ? "max-w-none" : "size-full object-contain"} />
        </button>
      </div>
      <p className="text-center font-bold">{work.title}</p>
    </div>
  );
}
