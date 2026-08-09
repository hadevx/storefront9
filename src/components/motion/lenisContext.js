import { createContext, useContext } from "react";

// Lives outside SmoothScroll.jsx so that file only exports a component and
// stays eligible for fast refresh.
export const LenisContext = createContext(null);

/** The shared Lenis instance, for anything that needs to drive the scroll. */
export const useLenis = () => useContext(LenisContext);
