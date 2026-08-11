const STATS = [
  { value: "02", suffix: "+", label: "Années d'expérience" },
  { value: "20", suffix: "+", label: "Projets réussis terminés" },
  { value: "95", suffix: "%", label: "Taux de Satisfaction Client" },
];

export function Stats() {
  return (
    <section className="bg-primary-900 py-8">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-16 gap-y-8 px-6 text-center text-white">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-5">
            <p className="font-mono text-5xl font-bold md:text-6xl">
              {stat.value}
              <span className="text-[#325a87]">{stat.suffix}</span>
            </p>
            <p className="max-w-[210px] text-sm font-semibold opacity-60">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
