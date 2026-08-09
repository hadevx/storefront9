import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";

import SplitHeading from "../motion/SplitHeading";
import Magnetic from "../motion/Magnetic";
import { BRAND } from "../../data/site";

const EASE = [0.22, 1, 0.36, 1];

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // The hero settles back and dims as the next section rides over it.
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden pt-[var(--nav-h)]">
      <motion.div style={{ opacity, y }} className="shell flex min-h-[calc(100svh-var(--nav-h))] flex-col">
        {/* Meta row */}
        <div className="flex items-center justify-between pt-6 font-mono text-micro uppercase text-ink-faint">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
          >
            {BRAND.since}
          </motion.span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
          >
            Kuwait City — 29.37°N
          </motion.span>
        </div>

        {/* Headline + image, interlocked on desktop */}
        <div className="relative flex flex-1 items-center py-10">
          <div className="grid w-full grid-cols-12 items-center gap-y-10">
            <div className="col-span-12 lg:col-span-8">
              <SplitHeading
                as="h1"
                animateOnScroll={false}
                delay={0.35}
                stagger={0.1}
                className="text-hero font-medium"
              >
                Essentials,
                <br />
                reduced to the
                <br />
                <span className="font-serif font-normal italic">essential.</span>
              </SplitHeading>
            </div>

            {/* Sits over the headline's right edge — the overlap is what makes
                the composition read as one object rather than two columns. */}
            <motion.div
              initial={{ clipPath: "inset(100% 0 0 0)" }}
              animate={{ clipPath: "inset(0% 0 0 0)" }}
              transition={{ duration: 1.3, delay: 0.5, ease: EASE }}
              className="col-span-12 sm:col-span-8 sm:col-start-3 lg:absolute lg:right-0 lg:top-1/2
                lg:col-span-4 lg:w-[26vw] lg:-translate-y-1/2"
            >
              <motion.div style={{ scale }} className="media aspect-[3/4] rounded-card">
                <img
                  src="/home/hero.jpg"
                  alt="A model wearing the season's heavyweight essentials"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Foot row. The scroll cue is a grid cell rather than an absolutely
            positioned overlay — pinned to the bottom of the viewport it landed
            on top of this row at common laptop heights. */}
        <div className="grid grid-cols-12 items-end gap-y-8 border-t border-ink-line py-8">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.9, ease: EASE }}
            className="col-span-12 max-w-prose text-pretty text-sm leading-relaxed text-ink-muted md:col-span-5"
          >
            A short, deliberate wardrobe cut from combed cotton and heavyweight fleece. Made in
            small batches, priced without the theatre, and built to still look right in five years.
          </motion.p>

          {/* Placed before the buttons so grid auto-flow keeps all three cells
              on the same row. */}
          <div className="col-span-3 col-start-6 hidden justify-center pb-3 md:flex">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: [0, 8, 0] }}
              transition={{
                opacity: { delay: 1.6, duration: 0.8 },
                y: { delay: 1.6, duration: 2.2, repeat: Infinity, ease: "easeInOut" },
              }}
              className="flex items-center gap-2 whitespace-nowrap font-mono text-micro uppercase text-ink-faint"
            >
              <ArrowDown size={12} strokeWidth={1.5} /> Scroll
            </motion.span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.25, duration: 0.9, ease: EASE }}
            className="col-span-12 flex flex-wrap items-center gap-3 md:col-span-4 md:col-start-9 md:justify-end"
          >
            <Magnetic>
              <Link to="/shop" className="btn btn-primary" data-cursor="Shop">
                <span>Shop the collection</span>
              </Link>
            </Magnetic>
            <Link to="/about" className="btn btn-ghost">
              <span>Our story</span>
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
