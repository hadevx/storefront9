import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import { BRAND } from "../data/site";
import SplitHeading from "./motion/SplitHeading";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Split-screen frame shared by sign in and register: an editorial panel on one
 * side, the form on the other. On small screens the image is dropped rather
 * than stacked — it adds nothing above a form the customer wants to finish.
 */
export default function AuthLayout({ eyebrow, title, lead, image, children, footer }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Editorial panel */}
      <motion.aside
        initial={{ clipPath: "inset(0 0 100% 0)" }}
        animate={{ clipPath: "inset(0 0 0% 0)" }}
        transition={{ duration: 1.1, ease: EASE }}
        className="relative hidden overflow-hidden bg-ink lg:block"
      >
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/10" />

        <div className="relative z-10 flex h-full flex-col justify-between p-gutter text-paper">
          <Link to="/" className="font-sans text-lg font-medium uppercase tracking-[0.3em]">
            {BRAND.name}
          </Link>
          <div>
            <p className="max-w-[24ch] font-serif text-[clamp(2rem,2.6vw,2.75rem)] italic leading-[1.15]">
              {BRAND.tagline}, made in small batches and priced without the theatre.
            </p>
            <p className="mt-6 font-mono text-micro uppercase text-paper/45">{BRAND.since}</p>
          </div>
        </div>
      </motion.aside>

      {/* Form panel */}
      <div className="flex items-center justify-center px-gutter py-20">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-12 inline-block font-sans text-base font-medium uppercase tracking-[0.3em] lg:hidden"
          >
            {BRAND.name}
          </Link>

          <p className="eyebrow">{eyebrow}</p>
          <SplitHeading
            as="h1"
            animateOnScroll={false}
            delay={0.1}
            className="mt-5 text-[clamp(2rem,3.6vw,2.75rem)] font-medium leading-[1.05] tracking-tight"
          >
            {title}
          </SplitHeading>
          {lead ? <p className="mt-5 text-sm text-ink-muted">{lead}</p> : null}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease: EASE }}
            className="mt-10"
          >
            {children}
          </motion.div>

          {footer ? <div className="mt-8 text-sm text-ink-muted">{footer}</div> : null}
        </div>
      </div>
    </main>
  );
}
