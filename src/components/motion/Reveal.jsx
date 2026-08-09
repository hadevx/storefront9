import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

/**
 * The single scroll-entrance used across the site: a short rise with a fade.
 *
 * `once` is on by default — content that re-animates every time it re-enters
 * the viewport gets tiring on a long page, and it fights the smooth scroll.
 */
export default function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  y = 28,
  duration = 0.9,
  amount = 0.35,
  className = "",
  ...rest
}) {
  const MotionTag = motion[Tag] || motion.div;

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Same entrance, staggered across children. Wrap each child in `RevealItem`.
 */
export function RevealGroup({
  children,
  className = "",
  stagger = 0.08,
  delay = 0,
  amount = 0.2,
  ...rest
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className = "", y = 24, as: Tag = "div", ...rest }) {
  const MotionTag = motion[Tag] || motion.div;

  return (
    <MotionTag
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
      }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
