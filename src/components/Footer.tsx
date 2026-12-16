export function Footer() {
  const year = new Date().getFullYear();

  return (
    // bg-primary-900 : même fond que toutes les autres sections (Hero, Stats, Projects...),
    // pour rester cohérent avec la DA au lieu du primary-500 (bleu-gris plus clair) précédent,
    // qui créait une bande visiblement plus claire tout en bas de la page.
    <footer className="bg-primary-900 px-6 py-16 text-center md:px-12">
      <p className="text-base font-medium text-primary-100">Copyright © {year}. Conçu et développé par Hans DOSSOU.</p>
    </footer>
  );
}
