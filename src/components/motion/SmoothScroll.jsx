import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { LenisContext } from "./lenisContext";

gsap.registerPlugin(ScrollTrigger);

/**
 * Smooth scrolling for the whole app.
 *
 * Lenis is driven off GSAP's ticker rather than its own rAF loop: two loops
 * running at slightly different times makes pinned ScrollTrigger sections
 * shudder, because the trigger updates a frame behind the transform.
 */
export default function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null);
  const { cartOpen, menuOpen, searchOpen } = useSelector((state) => state.ui);

  useEffect(() => {
    const instance = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // Native momentum on touch feels better than an emulated one, and it
      // keeps the address bar collapsing normally on mobile.
      syncTouch: false,
    });

    instance.on("scroll", ScrollTrigger.update);

    const tick = (time) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    setLenis(instance);

    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  // Freeze the page behind an overlay. Lenis owns the scroll position, so
  // toggling `overflow: hidden` alone would let the wheel keep moving it.
  useEffect(() => {
    if (!lenis) return;
    const locked = cartOpen || menuOpen || searchOpen;

    if (locked) lenis.stop();
    else lenis.start();

    document.documentElement.classList.toggle("lenis-stopped", locked);
  }, [lenis, cartOpen, menuOpen, searchOpen]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
