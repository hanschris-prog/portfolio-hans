import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import { useRef, type ReactNode } from "react";
import ellipseDot from "../assets/figma/ellipse-dot.svg";
import { useContent } from "../data/content";

function Pill({ label }: { label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-primary-500 px-3 py-1.5 text-sm font-medium text-primary-50 whitespace-nowrap">
      <img src={ellipseDot} alt="" className="size-2" />
      {label}
    </span>
  );
}

/**
 * Bande en boucle qui réagit au scroll : elle accélère avec la vitesse de défilement et change
 * de sens quand on remonte. La 2e copie ne sert qu'à boucler : masquée aux lecteurs d'écran.
 */
function VelocityRow({ direction, speed, children }: { direction: 1 | -1; speed: number; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 400, damping: 50 });
  const boost = useTransform(velocity, [-1500, 0, 1500], [-6, 0, 6], { clamp: false });
  const base = useMotionValue(0);
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);
  const sense = useRef<number>(direction);
  const paused = useRef(false);
  // Au doigt, les bandes gardent une vitesse et un sens constants : réagir au scroll donnait une
  // impression de tangage sur téléphone.
  const isTouch = useRef(window.matchMedia("(pointer: coarse)").matches);

  useAnimationFrame((_, delta) => {
    if (reduceMotion || paused.current) return;
    const b = isTouch.current ? 0 : boost.get();
    if (b !== 0) sense.current = direction * Math.sign(b);
    base.set(base.get() + sense.current * speed * (1 + Math.abs(b)) * (Math.min(delta, 50) / 1000));
  });

  return (
    <motion.div
      className="flex w-max"
      style={{ x }}
      onPointerEnter={(e) => (paused.current = e.pointerType === "mouse")}
      onPointerLeave={() => (paused.current = false)}
    >
      <div className="flex shrink-0 gap-4 pr-4">{children}</div>
      <div aria-hidden className="flex shrink-0 gap-4 pr-4">{children}</div>
    </motion.div>
  );
}

/** Compétences en boucle, suivies d'une grande bande typographique qui défile en sens inverse. */
export function SkillsMarquee() {
  const { skills, services } = useContent();
  return (
    <div className="w-full max-w-full space-y-5 overflow-x-hidden border-y border-primary-600 bg-primary-900 py-5">
      <VelocityRow direction={-1} speed={1.6}>
        {skills.map((skill) => (
          <Pill key={skill} label={skill} />
        ))}
      </VelocityRow>
      <div aria-hidden>
        <VelocityRow direction={1} speed={2.5}>
          {[...services, ...services].map((service, i) => (
            <span
              key={i}
              className="flex shrink-0 items-center gap-4 font-display text-5xl font-bold whitespace-nowrap text-primary-500 uppercase md:text-8xl"
            >
              {service.title}
              <span className="text-secondary-500">✦</span>
            </span>
          ))}
        </VelocityRow>
      </div>
    </div>
  );
}
