import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import SplitHeading from "../motion/SplitHeading";
import Reveal, { RevealGroup, RevealItem } from "../motion/Reveal";
import { useGetMainCategoriesWithCountsQuery } from "../../redux/queries/productApi";

// Category records carry no artwork, so the tiles cycle through the editorial
// set. Deterministic by position, so a category keeps the same image between
// visits instead of shuffling on every load.
const TILE_IMAGES = [
  "/home/x.jpg",
  "/work/work-2.jpg",
  "/home/y.jpg",
  "/work/work-4.jpg",
  "/home/c.webp",
  "/work/work-5.jpg",
];

export default function CollectionGrid() {
  const { data, isLoading } = useGetMainCategoriesWithCountsQuery();
  const categories = (Array.isArray(data) ? data : []).slice(0, 6);

  return (
    <section className="section shell">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-12">
        <div>
          <Reveal as="p" className="eyebrow" duration={0.6}>
            Collections
          </Reveal>
          <SplitHeading className="mt-5 max-w-[16ch] text-title font-medium">
            Start where the wardrobe starts.
          </SplitHeading>
        </div>
        <Reveal delay={0.1} className="max-w-sm text-pretty text-sm text-ink-muted">
          Six families of garment, each one built around a single fabric we have spent years
          getting right.
        </Reveal>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton aspect-[4/5] rounded-card" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="text-sm text-ink-muted">Collections are being updated.</p>
      ) : (
        <RevealGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
          {categories.map((category, index) => (
            <RevealItem key={category._id}>
              <Link
                to={`/category/${category._id}`}
                data-cursor="Open"
                className="group media media-zoom block aspect-[4/5] rounded-card"
              >
                <img
                  src={TILE_IMAGES[index % TILE_IMAGES.length]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />

                <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 text-paper">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-micro uppercase text-paper/60">
                        {Number(category.count) > 0
                          ? `${category.count} piece${Number(category.count) === 1 ? "" : "s"}`
                          : "Collection"}
                      </p>
                      <h3 className="mt-2 text-2xl font-medium tracking-tight text-paper">
                        {category.name}
                      </h3>
                    </div>
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border
                        border-paper/30 transition-all duration-500 ease-smooth
                        group-hover:bg-paper group-hover:text-ink"
                    >
                      <ArrowUpRight size={16} strokeWidth={1.5} />
                    </span>
                  </div>
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      )}
    </section>
  );
}
