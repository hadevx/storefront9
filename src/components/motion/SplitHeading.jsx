import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Headline that rises line by line from behind a clean edge.
 *
 * The lines are measured from the rendered text, so the split has to wait for
 * `document.fonts.ready` — splitting against the fallback font produces line
 * breaks in the wrong places, and they stay wrong once the webfont swaps in.
 */
export default function SplitHeading({
  children,
  as: Tag = "h2",
  className = "",
  delay = 0,
  stagger = 0.09,
  duration = 1.1,
  animateOnScroll = true,
  ...rest
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: 1 });
      return undefined;
    }

    // Restored verbatim on cleanup: SplitType rewrites the DOM, and we add
    // wrapper elements of our own on top of that.
    const originalHTML = el.innerHTML;

    let split;
    let ctx;
    let cancelled = false;

    const build = () => {
      if (cancelled) return;

      split = new SplitType(el, { types: "lines", lineClass: "split-line-inner" });

      // Each line needs its own mask; one mask on the heading would clip the
      // lines that are still below their final position.
      split.lines.forEach((line) => {
        const mask = document.createElement("span");
        mask.className = "split-line";
        line.parentNode.insertBefore(mask, line);
        mask.appendChild(line);
      });

      gsap.set(el, { opacity: 1 });

      ctx = gsap.context(() => {
        gsap.fromTo(
          split.lines,
          { yPercent: 115 },
          {
            yPercent: 0,
            duration,
            delay: animateOnScroll ? 0 : delay,
            stagger,
            ease: "power4.out",
            scrollTrigger: animateOnScroll
              ? { trigger: el, start: "top 88%", once: true }
              : undefined,
          },
        );
      }, el);
    };

    // Fonts are usually already loaded on client-side navigation, in which case
    // this resolves in the same tick.
    if (document.fonts?.ready) document.fonts.ready.then(build);
    else build();

    // Re-split on width changes only. A height change on mobile is usually the
    // address bar collapsing, and re-splitting there restarts the animation
    // mid-scroll.
    let lastWidth = window.innerWidth;
    let resizeTimer;
    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        ctx?.revert();
        split?.revert();
        el.innerHTML = originalHTML;
        build();
      }, 200);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      ctx?.revert();
      split?.revert();
      el.innerHTML = originalHTML;
    };
  }, [children, animateOnScroll, delay, stagger, duration]);

  return (
    <Tag ref={ref} className={`clip-line opacity-0 ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
