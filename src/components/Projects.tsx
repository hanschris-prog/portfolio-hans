import { useState } from "react";
import { PROJECTS, type ProjectCategory } from "../data/projects";

const FILTERS: Array<ProjectCategory | "Tout"> = [
  "Tout",
  "UI/UX",
  "Conception d'applications",
  "Conception graphique",
];

export function Projects() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Tout");
  const projects = filter === "Tout" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <section id="projets" className="rounded-t-[300px] bg-primary-900 px-6 py-24 md:px-[167px]">
      <div className="mx-auto flex max-w-[1586px] flex-col items-center gap-14">
        <div className="flex flex-col items-center gap-8 text-center">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-bold text-secondary-50 md:text-5xl">Projets récents</h2>
            <p className="max-w-2xl text-lg text-primary-100 md:text-2xl">
              Mon objectif est de vous accompagner à chaque étape de votre projet, en apportant une vision créative
              complète — UX/UI Web &amp; Mobile, et Graphisme.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {FILTERS.map((label) => (
              <button
                key={label}
                onClick={() => setFilter(label)}
                className={`rounded-lg px-5 py-2 font-display text-sm font-medium transition-colors md:text-base ${
                  filter === label
                    ? "bg-primary-600 text-white"
                    : "bg-primary-600/40 text-primary-100 hover:bg-primary-600/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <a
              key={project.id}
              href="#"
              className="group block aspect-[499/491] overflow-hidden rounded-[20px]"
            >
              <img
                src={project.thumbnail}
                alt={project.title}
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
