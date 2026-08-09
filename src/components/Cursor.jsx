import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

// Anything that should make the cursor bloom into a ring.
const INTERACTIVE = 'a, button, input, textarea, select, label, [role="button"], [data-cursor]';

/**
 * Trailing cursor ring.
 *
 * Mouse-only: a coarse pointer has no cursor to replace, and rendering one
 * there leaves a dot stuck wherever the last tap landed.
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState("");

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    setEnabled(fine.matches);

    const onChange = (event) => setEnabled(event.matches);
    fine.addEventListener("change", onChange);
    return () => fine.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const onMove = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);

      // Resolved per move rather than with listeners on every element, so
      // content rendered later (product cards, drawer contents) is covered too.
      const target = event.target.closest?.(INTERACTIVE);
      setHovering(Boolean(target));
      setLabel(target?.dataset?.cursor || "");
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[80] hidden -translate-x-1/2 -translate-y-1/2
        items-center justify-center rounded-full border border-ink mix-blend-difference lg:flex"
      style={{ x: springX, y: springY }}
      animate={{
        width: label ? 84 : hovering ? 46 : 12,
        height: label ? 84 : hovering ? 46 : 12,
        opacity: visible ? 1 : 0,
        backgroundColor: hovering || label ? "rgba(255,255,255,0)" : "rgb(255,255,255)",
        borderColor: "rgb(255,255,255)",
      }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {label ? (
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white">{label}</span>
      ) : null}
    </motion.div>
  );
}
