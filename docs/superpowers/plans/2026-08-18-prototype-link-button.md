# Bouton "ouvrir le prototype" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a small "ouvrir dans un nouvel onglet" icon button, always visible, in the bottom-right corner of a project card whenever that project has a `prototypeUrl` — currently Nonvi Voyage and Grand Public.

**Architecture:** One optional field (`prototypeUrl`) added to the existing `Project` type/data array in `src/data/projects.ts`. One conditionally-rendered `<a>` icon button added as a sibling of the existing hover-overlay `<div>` inside `ProjectCard` in `src/components/Projects.tsx`, so its visibility is independent of the overlay's opacity/hover state.

**Tech Stack:** React 19 + TypeScript + Tailwind v4 (Vite). No test runner is configured in this repo (`package.json` has no `test` script, no vitest/jest) — verification for every task is `npm run build` (tsc + vite build), `npm run lint` (oxlint), and a manual check in the Browser pane, matching how every prior feature in this codebase (hover overlay, mobile carousel, pagination dots) was verified. Do not introduce a test framework for this change.

## Global Constraints

- Only `nonvi` and `grand-public` get a `prototypeUrl` value — `afrika-talents` and `agora` keep the field absent, so no button renders for them (per spec: `docs/superpowers/specs/2026-08-18-prototype-link-button-design.md`).
- Button sits in the card's bottom-right corner (`absolute bottom-4 right-4`), outside the overlay's `opacity-0`/`group-hover:opacity-100` wrapper, so it stays visible at every breakpoint and hover state.
- Visual treatment matches the existing category badge: `bg-white/90`, `text-primary-900` icon, circular.
- `<a target="_blank" rel="noopener noreferrer">` with an explicit `aria-label` naming the project.
- No changes to the existing overlay content (title/subtitle/badge) or hover behavior.

---

### Task 1: Add `prototypeUrl` to the project data

**Files:**
- Modify: `src/data/projects.ts`

**Interfaces:**
- Produces: `Project.prototypeUrl?: string` — consumed by Task 2's `ProjectCard`.

- [ ] **Step 1: Add the optional field to the `Project` type**

In `src/data/projects.ts`, change:

```ts
export type Project = {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  thumbnail: string;
};
```

to:

```ts
export type Project = {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  thumbnail: string;
  prototypeUrl?: string;
};
```

- [ ] **Step 2: Set `prototypeUrl` on the `nonvi` and `grand-public` entries**

Replace the `nonvi` and `grand-public` objects in the `PROJECTS` array with:

```ts
  {
    id: "nonvi",
    title: "Projet Nonvi Voyage",
    subtitle: "Plateforme de réservation",
    category: "UI/UX",
    thumbnail: thumbNonvi,
    prototypeUrl:
      "https://www.figma.com/proto/OuzMbW9Sl9VGwQyGg5LfU4/Nonvi-voyage?node-id=5-112&starting-point-node-id=5%3A112&scaling=scale-down-width&content-scaling=fixed&t=UvcLFBtwJdsUq33i-1",
  },
```

and

```ts
  {
    id: "grand-public",
    title: "Projet Grand Public",
    subtitle: "Application mobile multimédia",
    category: "Conception d'applications",
    thumbnail: thumbGrandPublic,
    prototypeUrl:
      "https://www.figma.com/proto/b6i1nr3HAQsae1Amtd46KM/Grand-public-RFT?node-id=3-9&starting-point-node-id=3%3A4&t=msZXctNacrpKcogj-1",
  },
```

Leave `afrika-talents` and `agora` unchanged (no `prototypeUrl` key at all).

- [ ] **Step 3: Verify types**

Run: `npm run build`
Expected: succeeds with no TypeScript errors (this alone won't render anything new yet — `prototypeUrl` isn't consumed until Task 2 — so this step just confirms the data file is well-typed).

- [ ] **Step 4: Commit**

```bash
git add src/data/projects.ts
git commit -m "Ajoute prototypeUrl aux projets Nonvi Voyage et Grand Public"
```

---

### Task 2: Render the "ouvrir dans un nouvel onglet" button on the card

**Files:**
- Modify: `src/components/Projects.tsx`

**Interfaces:**
- Consumes: `Project.prototypeUrl?: string` (from Task 1).

- [ ] **Step 1: Add the button inside `ProjectCard`, as a sibling of the overlay `<div>`**

In `src/components/Projects.tsx`, `ProjectCard` currently ends like this (overlay div closes, then the outer card div closes):

```tsx
        <span className="w-fit rounded-full bg-white px-4 py-1.5 font-display text-sm font-medium text-primary-900">
          {project.category}
        </span>
      </div>
    </div>
  );
}
```

Change it to insert the conditional button between the overlay's closing `</div>` and the card's closing `</div>`:

```tsx
        <span className="w-fit rounded-full bg-white px-4 py-1.5 font-display text-sm font-medium text-primary-900">
          {project.category}
        </span>
      </div>

      {project.prototypeUrl && (
        <a
          href={project.prototypeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ouvrir le prototype de ${project.title} dans un nouvel onglet`}
          className="absolute right-4 bottom-4 z-10 flex size-10 items-center justify-center rounded-full bg-white/90 text-primary-900 shadow-md transition-transform hover:scale-105 focus-visible:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:size-11"
        >
          <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H5a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1v-3" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 4h5v5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 4.5L8 12" />
          </svg>
        </a>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify types and lint**

Run: `npm run build`
Expected: succeeds with no TypeScript errors.

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 3: Verify in the Browser pane**

Start the dev server (`preview_start` with the `portfolio-dev` launch config) and, in the Projects section:

- At mobile width (375px): confirm the button renders in the bottom-right corner of the Nonvi Voyage and Grand Public cards, and is absent on Afrika Talents and Agora. Read `project.prototypeUrl` values back via `getComputedStyle`/`href` on the anchor to confirm the right URL is wired to the right card.
- At desktop width (1440px): confirm the button is visible even when the card is *not* hovered (i.e. it does not depend on `group-hover`), positioned in the bottom-right corner, readable against the image.
- Confirm no console errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/Projects.tsx
git commit -m "Ajoute un bouton d'ouverture du prototype Figma sur les cartes projet"
```
