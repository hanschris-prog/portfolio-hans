import { MotionConfig } from "motion/react";
import { useState } from "react";
import { ScrollProgress } from "./components/motion/ScrollProgress";
import { SectionWipe } from "./components/motion/SectionWipe";
import { CustomCursor } from "./components/CustomCursor";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Preloader } from "./components/Preloader";
import { Stats } from "./components/Stats";
import { SkillsMarquee } from "./components/SkillsMarquee";
import { Projects } from "./components/Projects";
import { Strengths } from "./components/Strengths";
import { Experience } from "./components/Experience";
import { Services } from "./components/Services";
import { Testimonials } from "./components/Testimonials";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";

// Le preloader (~2 s) ne se joue qu'à la première visite de la session : le rejouer à chaque
// rechargement retardait l'affichage du Hero (LCP) et lassait les visiteurs qui reviennent.
// sessionStorage peut lever une exception (navigation privée stricte, stockage bloqué) : dans ce
// cas on joue simplement le preloader.
const PRELOADER_SEEN_KEY = "preloader-seen";

function hasSeenPreloader() {
  try {
    return sessionStorage.getItem(PRELOADER_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markPreloaderSeen() {
  try {
    sessionStorage.setItem(PRELOADER_SEEN_KEY, "1");
  } catch {
    // stockage indisponible : sans conséquence, le preloader se rejouera au prochain chargement
  }
}

function App() {
  // Le Hero attend la fin du preloader pour jouer sa propre cascade d'entrée — sinon les deux
  // se chevauchent (le Hero aurait déjà fini d'apparaître sous l'overlay du preloader).
  const [isLoaded, setIsLoaded] = useState(hasSeenPreloader);

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-primary-900">
      <ScrollProgress />
      <SectionWipe />
      {!isLoaded && (
        <Preloader
          onDone={() => {
            markPreloaderSeen();
            setIsLoaded(true);
          }}
        />
      )}
      <CustomCursor />
      <Navbar />
      <main>
        <Hero isLoaded={isLoaded} />
        <Stats />
        <SkillsMarquee />
        <Projects />
        <Strengths />
        <Experience />
        <Services />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </div>
    </MotionConfig>
  );
}

export default App;
