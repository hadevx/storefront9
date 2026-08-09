import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Pulls its child a little towards the cursor.
 *
 * Pointer-type is checked on the event rather than with a media query so a
 * hybrid laptop still gets the effect from its trackpad but not from a tap.
 */
export default function Magnetic({ children, strength = 0.35, className = "" }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const config = { stiffness: 220, damping: 18, mass: 0.6 };
  const springX = useSpring(x, config);
  const springY = useSpring(y, config);

  const handleMove = (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
