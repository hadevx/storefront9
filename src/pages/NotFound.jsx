import { Link } from "react-router-dom";

import Transition from "../components/Transition";
import SplitHeading from "../components/motion/SplitHeading";
import Reveal from "../components/motion/Reveal";

export default function NotFound() {
  return (
    <Transition>
      <main className="grid min-h-screen place-items-center px-gutter">
        <div className="w-full max-w-shell text-center">
          <Reveal as="p" className="eyebrow" duration={0.6}>
            Error 404
          </Reveal>

          <SplitHeading
            as="h1"
            animateOnScroll={false}
            delay={0.15}
            className="mt-8 text-display font-medium"
          >
            Lost thread.
          </SplitHeading>

          <Reveal delay={0.35} className="mx-auto mt-8 max-w-sm text-pretty text-ink-muted">
            The page you were after has moved or never existed. The shop, happily, is still where
            you left it.
          </Reveal>

          <Reveal delay={0.45} className="mt-12 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn btn-primary">
              <span>Back to the shop</span>
            </Link>
            <Link to="/" className="btn btn-ghost">
              <span>Home</span>
            </Link>
          </Reveal>
        </div>
      </main>
    </Transition>
  );
}
