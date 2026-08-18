import { useState } from "react";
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

function App() {
  // Le Hero attend la fin du preloader pour jouer sa propre cascade d'entrée — sinon les deux
  // se chevauchent (le Hero aurait déjà fini d'apparaître sous l'overlay du preloader).
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="min-h-screen bg-primary-900">
      {!isLoaded && <Preloader onDone={() => setIsLoaded(true)} />}
      <CustomCursor />
      <Navbar onLogoClick={() => setIsLoaded(false)} />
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
  );
}

export default App;
