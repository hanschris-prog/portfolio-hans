import {
  type InputHTMLAttributes,
  type KeyboardEvent,
  type TextareaHTMLAttributes,
  useEffect,
  useRef,
  useState,
} from "react";
import { COUNTRY_CODES, type CountryCode } from "../../data/countryCodes";

type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string };

export function InputField({ label, id, ...props }: InputFieldProps) {
  return (
    <label htmlFor={id} className="flex w-full flex-col gap-2">
      <span className="font-display text-sm font-semibold text-primary-500">{label}</span>
      <input
        id={id}
        className="h-12 w-full rounded-lg border border-primary-100 bg-white px-4 text-sm text-primary-900 placeholder:text-[#94a3b8] focus:border-secondary-500 focus:outline-none"
        {...props}
      />
    </label>
  );
}

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

export function TextareaField({ label, id, ...props }: TextareaFieldProps) {
  return (
    <label htmlFor={id} className="flex w-full flex-col gap-2">
      <span className="font-display text-sm font-semibold text-primary-500">{label}</span>
      <textarea
        id={id}
        rows={4}
        className="w-full resize-none rounded-lg border border-primary-100 bg-white px-4 py-3.5 text-sm text-primary-900 placeholder:text-[#94a3b8] focus:border-secondary-500 focus:outline-none"
        {...props}
      />
    </label>
  );
}

/** Minuscules sans accents, pour que "benin" trouve "Bénin" et "cote" trouve "Côte d'Ivoire". */
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Un pays correspond s'il contient la recherche dans son nom, son indicatif (avec ou sans "+")
 * ou son code ISO ("fr", "ci"...). */
function matchesCountry(country: CountryCode, query: string) {
  const q = normalize(query);
  if (!q) return true;
  const digits = q.replace(/[^\d]/g, "");
  return (
    normalize(country.name).includes(q) ||
    country.iso2.toLowerCase() === q ||
    (digits !== "" && country.dial.replace("+", "").startsWith(digits))
  );
}

/**
 * Sélecteur d'indicatif maison (bouton + panneau avec recherche) à la place de l'ancien
 * <input list> + <datalist>, qui posait plusieurs problèmes :
 * - le champ était pré-rempli avec "+229", et le navigateur ne propose que les options qui
 *   correspondent à la valeur en cours : au clic, seul le Bénin apparaissait, il fallait d'abord
 *   effacer le champ pour voir les autres pays ;
 * - la recherche par nom de pays ("France") ne marche pas partout (Firefox et Safari ne filtrent
 *   que sur la valeur, ici l'indicatif) et le <datalist> est mal pris en charge sur iOS ;
 * - le champ acceptait n'importe quel texte libre, envoyé tel quel dans le message reçu.
 * Ici l'indicatif envoyé (champ caché "phone_indicatif") vient toujours de la liste.
 */
export function PhoneField({ id = "phone" }: { id?: string }) {
  const [country, setCountry] = useState<CountryCode>(COUNTRY_CODES[0]);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Tri par pertinence : code ISO exact ("fr" → France), puis nom qui commence par la recherche,
  // puis le reste — sinon "fr" mettait "Afrique du Sud" avant "France". sort() est stable : à
  // pertinence égale, l'ordre de la liste (Bénin en tête, puis alphabétique) est conservé.
  const q = normalize(query);
  const rank = (c: CountryCode) =>
    c.iso2.toLowerCase() === q ? 0 : normalize(c.name).startsWith(q) ? 1 : 2;
  const results = COUNTRY_CODES.filter((c) => matchesCountry(c, query)).sort((a, b) => rank(a) - rank(b));
  const listboxId = `${id}-country-list`;

  // Ferme le panneau au clic en dehors (même comportement que le menu des filtres projets).
  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // À l'ouverture : recherche vide, focus dans le champ de recherche, pays actuel mis en avant.
  useEffect(() => {
    if (!isOpen) return;
    searchRef.current?.focus();
  }, [isOpen]);

  // Garde l'option active visible pendant la navigation au clavier.
  useEffect(() => {
    if (!isOpen) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  function open() {
    setQuery("");
    setActiveIndex(Math.max(0, COUNTRY_CODES.indexOf(country)));
    setIsOpen(true);
  }

  function select(next: CountryCode) {
    setCountry(next);
    setIsOpen(false);
    numberRef.current?.focus();
  }

  function handleSearchKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      // Empêche Entrée de soumettre le formulaire de contact pendant la recherche.
      e.preventDefault();
      if (results[activeIndex]) select(results[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === "Tab") {
      setIsOpen(false);
    }
  }

  return (
    <div ref={wrapperRef} className="relative flex w-full flex-col gap-2">
      <label htmlFor={id} className="font-display text-sm font-semibold text-primary-500">
        N° de téléphone *
      </label>
      <div className="flex h-12 w-full items-center overflow-hidden rounded-lg border border-primary-100 bg-white focus-within:border-secondary-500">
        <input type="hidden" name="phone_indicatif" value={country.dial} />
        <button
          ref={triggerRef}
          type="button"
          onClick={() => (isOpen ? setIsOpen(false) : open())}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-label={`Indicatif : ${country.name} ${country.dial}. Changer de pays`}
          className="flex h-full shrink-0 items-center gap-1.5 border-r border-primary-100 bg-white px-3 text-sm font-medium text-[#64748b] hover:bg-primary-50/60 focus:outline-none focus-visible:bg-primary-50"
        >
          <span className="text-xs font-semibold text-primary-400">{country.iso2}</span>
          <span className="text-primary-900">{country.dial}</span>
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            className={`size-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 7.5l5 5 5-5" />
          </svg>
        </button>
        <input
          ref={numberRef}
          id={id}
          name="phone_numero"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          placeholder="Ex : 97000000"
          className="h-full w-full min-w-0 px-4 text-sm text-primary-900 placeholder:text-[#94a3b8] focus:outline-none"
        />
      </div>

      {/* Panneau hors du conteneur en overflow-hidden ci-dessus, sinon il serait rogné. */}
      {isOpen && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-lg border border-primary-100 bg-white shadow-xl">
          <div className="border-b border-primary-100 p-2">
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleSearchKeyDown}
              role="combobox"
              aria-expanded
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={results[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
              aria-label="Rechercher un pays ou un indicatif"
              placeholder="Pays ou indicatif (ex : France, 33)"
              className="h-10 w-full rounded-md border border-primary-100 px-3 text-sm text-primary-900 placeholder:text-[#94a3b8] focus:border-secondary-500 focus:outline-none"
            />
          </div>
          <ul ref={listRef} id={listboxId} role="listbox" aria-label="Pays" className="max-h-60 overflow-y-auto py-1">
            {results.length === 0 && <li className="px-4 py-3 text-sm text-primary-400">Aucun pays trouvé</li>}
            {results.map((c, i) => (
              <li
                key={c.iso2}
                id={`${listboxId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={c.iso2 === country.iso2}
                // onMouseDown + preventDefault : garde le focus dans la recherche jusqu'à la
                // sélection (sinon le blur ferme le clavier mobile avant que le clic n'aboutisse).
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(c)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm ${
                  i === activeIndex ? "bg-primary-50" : ""
                } ${c.iso2 === country.iso2 ? "font-semibold text-primary-900" : "text-primary-500"}`}
              >
                <span className="truncate">{c.name}</span>
                <span className="shrink-0 text-[#64748b]">{c.dial}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
