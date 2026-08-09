import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import ProductCard, { ProductCardSkeleton } from "../ProductCard";
import SplitHeading from "../motion/SplitHeading";
import Reveal from "../motion/Reveal";

/**
 * A titled product row. Four across on desktop; a snapping, edge-bleeding
 * carousel on small screens so the cards keep their portrait proportions
 * instead of being squeezed two-up.
 */
export default function FeaturedRail({
  eyebrow,
  title,
  products = [],
  isLoading = false,
  to = "/shop",
  linkLabel = "View all",
  limit = 4,
}) {
  const visible = products.slice(0, limit);

  return (
    <section className="section shell">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-12">
        <div>
          <Reveal as="p" className="eyebrow" duration={0.6}>
            {eyebrow}
          </Reveal>
          <SplitHeading className="mt-5 max-w-[14ch] text-title font-medium">{title}</SplitHeading>
        </div>

        <Reveal delay={0.1}>
          <Link to={to} className="group inline-flex items-center gap-2 text-sm text-ink-muted">
            <span className="link-wipe">{linkLabel}</span>
            <ArrowRight
              size={16}
              strokeWidth={1.5}
              className="transition-transform duration-500 ease-smooth group-hover:translate-x-1"
            />
          </Link>
        </Reveal>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-gutter">
          {Array.from({ length: limit }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <p className="text-sm text-ink-muted">Nothing to show here just yet — check back shortly.</p>
      ) : (
        <div
          className="no-scrollbar -mx-gutter flex snap-x snap-mandatory gap-4 overflow-x-auto px-gutter
            sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-4 sm:gap-y-10 sm:overflow-visible sm:px-0
            lg:grid-cols-4 lg:gap-x-gutter"
        >
          {visible.map((product, index) => (
            <div
              key={product._id}
              className="w-[74vw] shrink-0 snap-start sm:w-auto sm:shrink"
            >
              <ProductCard product={product} index={index} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
