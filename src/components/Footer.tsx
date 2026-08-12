export function Footer() {
  const monthYear = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date());
  const label = monthYear.charAt(0).toUpperCase() + monthYear.slice(1);

  return (
    // bg-primary-900 : même fond que toutes les autres sections (Hero, Stats, Projects...),
    // pour rester cohérent avec la DA au lieu du primary-500 (bleu-gris plus clair) précédent,
    // qui créait une bande visiblement plus claire tout en bas de la page.
    <footer className="bg-primary-900 px-6 py-16 text-center md:px-12">
      <p className="text-base font-medium text-primary-100">Copyright © {label}. Conçu et développé par Hans DOSSOU.</p>
    </footer>
  );
}
