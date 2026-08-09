import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * The scroll set-piece: a framed image that opens out to full bleed as the
 * section passes, with a headline that separates over the top of it.
 *
 * Everything is driven off one scroll progress value on a tall spacer with a
 * sticky viewport inside, so nothing is pinned imperatively and the layout
 * survives a resize mid-scroll.
 */
export default function Showcase() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const width = useTransform(scrollYProgress, [0, 0.55], ["62%", "100%"]);
  const height = useTransform(scrollYProgress, [0, 0.55], ["58vh", "100vh"]);
  const radius = useTransform(scrollYProgress, [0, 0.55], [24, 0]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);

  const captionOpacity = useTransform(scrollYProgress, [0.45, 0.62], [0, 1]);
  const topY = useTransform(scrollYProgress, [0.45, 0.85], ["2rem", "0rem"]);
  const bottomY = useTransform(scrollYProgress, [0.45, 0.85], ["-2rem", "0rem"]);

  return (
    <section ref={ref} className="relative h-[230vh] bg-paper">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <motion.div
          style={{ width, height, borderRadius: radius }}
          className="media grain relative overflow-hidden"
        >
          <motion.img
            src="/home/g.jpg"
            alt="The heavyweight fleece, photographed in daylight"
            style={{ scale: imageScale }}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-ink/25" />

          {/* Caption only resolves once the frame has opened out. */}
          <motion.div
            style={{ opacity: captionOpacity }}
            className="absolute inset-0 z-10 flex flex-col justify-between p-gutter text-paper"
          >
            <motion.div style={{ y: topY }} className="flex items-start justify-between gap-6">
              <p className="font-mono text-micro uppercase text-paper/60">Season 07</p>
              <p className="max-w-[22ch] text-right font-mono text-micro uppercase text-paper/60">
                Photographed in Kuwait, February
              </p>
            </motion.div>

            <motion.div
              style={{ y: bottomY }}
              className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
            >
              <h2 className="max-w-[14ch] text-title font-medium">
                The weight you notice, the fit you forget.
              </h2>
              <Link to="/shop" className="btn btn-light shrink-0" data-cursor="Shop">
                <span>See the pieces</span>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
