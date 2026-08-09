import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import ProductCard, { ProductCardSkeleton } from "../components/ProductCard";
import Reveal from "../components/motion/Reveal";
import { useGetAllProductsQuery } from "../redux/queries/productApi";
import { useCategoryNames } from "../hooks/useCategoryNames";
import { hasRealDiscount, unitPrice } from "../utils/product";

const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "new", label: "Newest" },
  { key: "price-asc", label: "Price ↑" },
  { key: "price-desc", label: "Price ↓" },
  { key: "sale", label: "On sale" },
];

const categoryIdOf = (product) =>
  typeof product?.category === "object" ? product?.category?._id : product?.category;

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const sort = params.get("sort") || "featured";
  const category = params.get("category") || "all";

  const { data, isLoading, isError } = useGetAllProductsQuery();
  const categoryNames = useCategoryNames();
  const products = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  // Only categories that actually have something in them are offered as
  // filters — an empty filter chip is a dead end.
  const filters = useMemo(() => {
    const counts = new Map();
    products.forEach((product) => {
      const id = String(categoryIdOf(product) || "");
      if (id) counts.set(id, (counts.get(id) || 0) + 1);
    });

    return [...counts.entries()]
      .map(([id, count]) => ({ id, count, name: categoryNames[id] }))
      .filter((entry) => entry.name)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, categoryNames]);

  const visible = useMemo(() => {
    let list = products;

    if (category !== "all") {
      list = list.filter((product) => String(categoryIdOf(product)) === category);
    }
    if (sort === "sale") {
      list = list.filter(hasRealDiscount);
    }

    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => unitPrice(a) - unitPrice(b));
    if (sort === "price-desc") sorted.sort((a, b) => unitPrice(b) - unitPrice(a));
    if (sort === "new") {
      sorted.sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));
    }
    return sorted;
  }, [products, category, sort]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === "all" || value === "featured") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow="The shop"
          title="Everything we make."
          lead="A deliberately short catalogue. Every piece is cut from a material we have used
            before, in a fit we have already spent a season correcting."
        />

        {/* Sticky control bar */}
        <div className="sticky top-[var(--nav-h)] z-30 border-y border-ink-line bg-paper/85 backdrop-blur-xl">
          <div className="shell flex items-center gap-6 overflow-x-auto py-4 no-scrollbar">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setParam("category", "all")}
                className={`shrink-0 rounded-pill border px-4 py-2 text-xs transition-colors duration-300 ${
                  category === "all"
                    ? "border-ink bg-ink text-paper"
                    : "border-ink-line text-ink-muted hover:border-ink hover:text-ink"
                }`}
              >
                All
              </button>
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setParam("category", filter.id)}
                  className={`shrink-0 rounded-pill border px-4 py-2 text-xs transition-colors duration-300 ${
                    category === filter.id
                      ? "border-ink bg-ink text-paper"
                      : "border-ink-line text-ink-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  {filter.name}
                  <span className="ml-2 opacity-50">{filter.count}</span>
                </button>
              ))}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-3 pl-6">
              <span className="hidden font-mono text-micro uppercase text-ink-faint sm:inline">
                {visible.length} result{visible.length === 1 ? "" : "s"}
              </span>
              <label className="sr-only" htmlFor="sort">
                Sort products
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(event) => setParam("sort", event.target.value)}
                className="rounded-pill border border-ink-line bg-transparent px-4 py-2 text-xs
                  text-ink outline-none transition-colors hover:border-ink"
              >
                {SORTS.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <section className="shell pb-section pt-12">
          {isError ? (
            <p className="py-20 text-center text-sm text-ink-muted">
              We could not load the catalogue just now. Please refresh in a moment.
            </p>
          ) : isLoading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter">
              {Array.from({ length: 8 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <Reveal className="py-20 text-center">
              <p className="font-serif text-3xl italic">Nothing here.</p>
              <p className="mx-auto mt-4 max-w-sm text-sm text-ink-muted">
                No pieces match this combination. Clear the filters to see the full catalogue.
              </p>
              <button
                type="button"
                onClick={() => setParams(new URLSearchParams(), { replace: true })}
                className="btn btn-ghost mt-8"
              >
                <span>Clear filters</span>
              </button>
            </Reveal>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter lg:gap-y-16">
              {visible.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  index={index}
                  priority={index < 4}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </Transition>
  );
}
