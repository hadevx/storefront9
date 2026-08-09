import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { TESTIMONIALS } from "../../data/site";
import Reveal from "../motion/Reveal";

const EASE = [0.22, 1, 0.36, 1];
const INTERVAL = 7000;

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % TESTIMONIALS.length), INTERVAL);
    return () => clearInterval(id);
  }, [paused]);

  const active = TESTIMONIALS[index];

  return (
    <section
      className="section bg-ink text-paper"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="shell">
        <Reveal as="p" className="eyebrow text-paper/40" duration={0.6}>
          Worn every day by
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            {/* Fixed minimum height so the section does not jump between quotes
                of different lengths. */}
            <div className="min-h-[13rem] sm:min-h-[11rem]">
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  <p className="text-balance font-serif text-[clamp(1.6rem,3.4vw,3rem)] font-normal leading-[1.15]">
                    “{active.quote}”
                  </p>
                  <footer className="mt-8 flex items-center gap-4">
                    <img
                      src={active.image}
                      alt=""
                      loading="lazy"
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <span className="text-sm">
                      <span className="block text-paper">{active.name}</span>
                      <span className="block text-paper/50">{active.role}</span>
                    </span>
                  </footer>
                </motion.blockquote>
              </AnimatePresence>
            </div>

            <div className="mt-10 flex items-center gap-3">
              {TESTIMONIALS.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show review from ${item.name}`}
                  aria-current={i === index}
                  className="group py-2"
                >
                  <span
                    className={`block h-px w-12 transition-colors duration-500 ${
                      i === index ? "bg-paper" : "bg-paper/25 group-hover:bg-paper/60"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <Reveal className="lg:col-span-4 lg:col-start-9">
            <dl className="grid grid-cols-2 gap-8 border-t border-paper/15 pt-8">
              {[
                ["4.9", "Average rating"],
                ["12k", "Orders shipped"],
                ["14 days", "Free returns"],
                ["2 years", "Repair promise"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="text-[clamp(1.6rem,2.4vw,2.25rem)] font-medium tracking-tight text-paper">
                    {value}
                  </dt>
                  <dd className="mt-1 font-mono text-micro uppercase text-paper/45">{label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
