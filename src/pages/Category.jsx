import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import ProductCard, { ProductCardSkeleton } from "../components/ProductCard";
import Spinner from "../components/Spinner";
import Reveal from "../components/motion/Reveal";
import { useGetProductsByCategoryQuery } from "../redux/queries/productApi";

export default function Category() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);

  const { data, isLoading, isFetching, isError } = useGetProductsByCategoryQuery({ id, page });

  // Reset when navigating between categories, otherwise the previous
  // category's products stay on screen under the new heading.
  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [id]);

  // The endpoint paginates, so pages are appended rather than replaced —
  // except page one, which is the source of truth after a refetch.
  useEffect(() => {
    if (!data?.products) return;
    setItems((previous) =>
      data.pagination?.page === 1 ? data.products : [...previous, ...data.products],
    );
  }, [data]);

  const categoryName = data?.category?.name || "Collection";
  const total = data?.pagination?.total ?? items.length;
  const hasNext = Boolean(data?.pagination?.hasNext);

  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow={
            <>
              <Link to="/shop" className="link-wipe">
                Shop
              </Link>
              {" / "}
              {categoryName}
            </>
          }
          title={categoryName}
          lead={
            total > 0
              ? `${total} piece${total === 1 ? "" : "s"} in this collection, all cut from the same short list of materials.`
              : undefined
          }
        />

        <section className="shell pb-section">
          {isError ? (
            <p className="py-20 text-center text-sm text-ink-muted">
              This collection could not be loaded. Please try again shortly.
            </p>
          ) : isLoading && items.length === 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter">
              {Array.from({ length: 8 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <Reveal className="py-20 text-center">
              <p className="font-serif text-3xl italic">This collection is empty.</p>
              <Link to="/shop" className="btn btn-ghost mt-8">
                <span>Browse everything</span>
              </Link>
            </Reveal>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter lg:gap-y-16">
                {items.map((product, index) => (
                  <ProductCard
                    key={`${product._id}-${index}`}
                    product={product}
                    index={index}
                    priority={index < 4}
                  />
                ))}
              </div>

              {hasNext ? (
                <div className="mt-16 flex justify-center">
                  <button
                    type="button"
                    disabled={isFetching}
                    onClick={() => setPage((current) => current + 1)}
                    className="btn btn-ghost"
                  >
                    <span className="flex items-center gap-2">
                      {isFetching ? <Spinner className="h-4 w-4" /> : null}
                      {isFetching ? "Loading" : "Load more"}
                    </span>
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </main>
    </Transition>
  );
}
