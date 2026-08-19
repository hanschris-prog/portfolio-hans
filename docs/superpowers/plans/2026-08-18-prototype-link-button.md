# Bouton "ouvrir le prototype" Implementation Plan

> **Statut : livré — ce document a été mis à jour a posteriori pour refléter l'implémentation réelle.**
> La version initiale de ce plan divergeait de `docs/superpowers/specs/2026-08-18-prototype-link-button-design.md`
> sur le périmètre (2 projets vs 4) et le placement DOM du bouton (frère indépendant de l'overlay vs imbriqué
> dedans). C'est la Spec qui a été suivie ; le contenu ci-dessous décrit ce qui a réellement été construit dans
> `src/data/projects.ts` et `src/components/Projects.tsx`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a small "ouvrir dans un nouvel onglet" icon button in the bottom-right corner of a project card whenever that project has a `prototypeUrl` — shipped for **all four** projects: Nonvi Voyage, Afrika Talents, Agora, and Grand Public.

**Architecture:** One optional field (`prototypeUrl`) added to the existing `Project` type/data array in `src/data/projects.ts`. The button `<a>` is rendered **inside** the existing hover-overlay `<div>` in `ProjectCard` (`src/components/Projects.tsx`), so it inherits the overlay's opacity/hover behavior — revealed on hover from `sm` up, always visible below `sm` (same rule as the title/subtitle/badge). A second, invisible full-card `<a>` (`aria-hidden`, `sm:hidden`) was added underneath it to give mobile taps a comfortable target, since the small icon alone is hard to hit precisely by touch.

**Tech Stack:** React 19 + TypeScript + Tailwind v4 (Vite). No test runner is configured in this repo (`package.json` has no `test` script, no vitest/jest) — verification for every task is `npm run build` (tsc + vite build), `npm run lint` (oxlint), and a manual check in the Browser pane, matching how every prior feature in this codebase (hover overlay, mobile carousel, pagination dots) was verified. No test framework was introduced for this change.

## Global Constraints (as shipped)

- All four projects (`nonvi`, `afrika-talents`, `agora`, `grand-public`) have a `prototypeUrl` value. The field stays optional on the `Project` type for any future project without a public prototype (per spec: `docs/superpowers/specs/2026-08-18-prototype-link-button-design.md`).
- The icon button sits inside the overlay panel (`absolute right-4 bottom-4 z-10`), nested in the same `absolute inset-0` panel that already carries the title/subtitle/category badge — not a sibling outside it. It therefore shares the overlay's visibility rule: `opacity-100` (always visible) below `sm`, `sm:opacity-0 sm:group-hover:opacity-100` (hover-revealed) from `sm` up.
- A second full-card `<a>` (`absolute inset-0 z-0 sm:hidden`, `aria-hidden="true"`, `tabIndex={-1}`) sits beneath the icon (`z-0` vs the icon's `z-10`) to enlarge the tap target on mobile, where precisely hitting the small icon is uncomfortable. It's hidden from `sm` up and excluded from keyboard/screen-reader navigation since the icon above is already the accessible equivalent link.
- Visual treatment matches the existing category badge: `bg-white/90`, `text-primary-900` icon, circular (`size-10`, `sm:size-11`).
- `<a target="_blank" rel="noopener noreferrer">` with an explicit `aria-label` naming the project.
- No changes to the existing overlay content (title/subtitle/badge) or hover behavior — the button follows the same visibility rule, it has no separate logic.

---

### Task 1: Add `prototypeUrl` to the project data — ✅ shipped

**Files:**
- Modified: `src/data/projects.ts`

**Interfaces:**
- Produces: `Project.prototypeUrl?: string` — consumed by Task 2's `ProjectCard`.

`Project` type, as shipped:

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

All four entries in `PROJECTS` carry a `prototypeUrl` (Figma proto links): `nonvi`, `afrika-talents`, `agora`, `grand-public`. See `src/data/projects.ts` for the exact URLs.

Verification performed: `npm run build` (tsc + vite build) succeeded with no TypeScript errors; `npm run lint` (oxlint) clean.

---

### Task 2: Render the "ouvrir dans un nouvel onglet" button on the card — ✅ shipped

**Files:**
- Modified: `src/components/Projects.tsx`

**Interfaces:**
- Consumes: `Project.prototypeUrl?: string` (from Task 1).

As shipped, inside `ProjectCard`, the button is nested **inside** the overlay `<div>` (not a sibling after it), immediately after the category badge:

```tsx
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
```

...followed, as a sibling of the `motion.div` card wrapper's overlay, by the mobile full-card tap target:

```tsx
{project.prototypeUrl && (
  <a
    href={project.prototypeUrl}
    target="_blank"
    rel="noopener noreferrer"
    aria-hidden="true"
    tabIndex={-1}
    className="absolute inset-0 z-0 sm:hidden"
  />
)}
```

Verification performed:
- `npm run build`: succeeded with no TypeScript errors.
- `npm run lint`: no errors.
- Manual check in the Browser pane at mobile width (375px): button renders in the bottom-right corner on all four cards, full-card tap target confirmed via the wrapping `<a>`; at desktop width (1440px): icon button confirmed hover-revealed (not visible without `group-hover`), positioned bottom-right, readable against each thumbnail; no console errors.

---

## Divergence from the original plan draft (for the record)

The first draft of this plan (superseded by the content above) proposed a narrower scope that was **not** what shipped:

- Only 2 projects (`nonvi`, `grand-public`) instead of all 4.
- The button as a `<div>`-sibling **outside** the overlay's opacity/hover wrapper, always visible on desktop regardless of hover — instead of nested inside the overlay and hover-revealed like the rest of its content.
- No mention of a dedicated mobile tap-target layer.

`docs/superpowers/specs/2026-08-18-prototype-link-button-design.md` is the spec that was actually followed; this plan has been rewritten to match it and the shipped code.
