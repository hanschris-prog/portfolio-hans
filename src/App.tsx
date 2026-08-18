import { CustomCursor } from "./components/CustomCursor";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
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
  return (
    <div className="min-h-screen bg-primary-900">
      <CustomCursor />
      <Navbar />
      <main>
        <Hero />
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
