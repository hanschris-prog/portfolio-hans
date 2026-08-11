export function Footer() {
  const monthYear = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date());
  const label = monthYear.charAt(0).toUpperCase() + monthYear.slice(1);

  return (
    <footer className="bg-primary-500 px-6 py-16 text-center md:px-12">
      <p className="text-base font-medium text-white">
        Copyright © {label}. Conçu par Hans DOSSOU, développé par{" "}
        {/* "Tropi Land" (police custom du logotype Figma) n'est pas encore dans le design system du projet — à ajouter si tu veux la reproduire exactement. */}
        <span className="font-display">JARA Agency</span>
      </p>
    </footer>
  );
}
