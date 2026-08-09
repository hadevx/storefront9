import { motion } from "framer-motion";

const EASE = [0.76, 0, 0.24, 1];

/**
 * Page-level curtain wipe. Wrap the root element of every route in this and
 * render the routes inside `<AnimatePresence mode="wait">`.
 *
 * Two panels rather than one: the outgoing page is covered from the top and
 * the incoming page is uncovered towards the bottom, so the wipe reads as one
 * continuous movement instead of a curtain that opens where it just closed.
 */
export default function Transition({ children, className = "" }) {
  return (
    <>
      <motion.div
        className="pointer-events-none fixed inset-0 z-[70] origin-bottom bg-ink"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
      />
      <motion.div
        className="pointer-events-none fixed inset-0 z-[70] origin-top bg-ink"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      />
      <div className={className}>{children}</div>
    </>
  );
}
