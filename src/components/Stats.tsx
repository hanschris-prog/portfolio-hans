const STATS = [
  { value: "02", suffix: "+", label: "Années d'expérience" },
  { value: "20", suffix: "+", label: "Projets réussis terminés" },
  { value: "95", suffix: "%", label: "Taux de Satisfaction Client" },
];

export function Stats() {
  return (
    <section className="bg-primary-900 py-8">
      {/*
        Figma : 394px entre chaque bloc de stat sur le canevas de référence 1920px (394/1920 =
        20.5208vw). On garde ce ratio fluide plafonné à 394px, et on élargit le conteneur pour
        laisser la place aux 3 blocs + 2 écarts (~1298px de contenu à pleine largeur) sans passer
        à la ligne trop tôt ; flex-wrap reste le filet de sécurité sur mobile.
      */}
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-center gap-x-[min(20.5208vw,394px)] gap-y-8 px-6 text-center text-white">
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
