import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * Image that drifts against the page as it scrolls past.
 *
 * The image is scaled up by the same amount it travels, so the frame never
 * shows an empty edge at either end of the range.
 */
export default function Parallax({
  src,
  alt = "",
  className = "",
  imgClassName = "",
  speed = 0.18,
  priority = false,
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const travel = `${speed * 100}%`;
  const y = useTransform(scrollYProgress, [0, 1], [`-${travel}`, travel]);

  return (
    <div ref={ref} className={`media ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        style={{ y, scale: 1 + speed * 2 }}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
