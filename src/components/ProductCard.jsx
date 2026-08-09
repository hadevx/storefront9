import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

import { addToCart } from "../redux/slices/cartSlice";
import { openCart } from "../redux/slices/uiSlice";
import { useCategoryNames } from "../hooks/useCategoryNames";
import {
  FALLBACK_IMAGE,
  assetUrl,
  categoryLabel,
  formatKD,
  hasRealDiscount,
  listPrice,
  productImage,
  unitPrice,
} from "../utils/product";

/**
 * Second image for the hover cross-fade: the next photo of the product, or
 * failing that the first photo of another colourway. Undefined when the
 * product only has one image, in which case the card just zooms.
 */
const hoverImage = (product) => {
  const primary = productImage(product);
  const candidate =
    product?.image?.[1]?.url ||
    product?.variants?.find((variant) => assetUrl(variant?.images?.[0]?.url) !== primary)
      ?.images?.[0]?.url;
  return assetUrl(candidate);
};

export default function ProductCard({ product, index = 0, priority = false }) {
  const dispatch = useDispatch();
  const categoryNames = useCategoryNames();
  const [adding, setAdding] = useState(false);

  const price = unitPrice(product);
  const onSale = hasRealDiscount(product);
  const primary = productImage(product);
  const secondary = hoverImage(product);

  // Sizes shown in the quick-add strip. Only the first colourway is offered
  // here — picking a colour is a decision for the product page.
  const variant = product?.variants?.[0] || null;
  const sizes = useMemo(
    () => (variant?.sizes || []).filter((s) => Number(s?.stock) > 0),
    [variant],
  );

  const soldOut = variant
    ? (product.variants || []).every((v) =>
        (v.sizes || []).every((s) => Number(s?.stock) <= 0),
      )
    : Number(product?.countInStock) <= 0;

  const add = (size) => {
    dispatch(
      addToCart({
        ...product,
        variantId: variant?._id || null,
        variantColor: variant?.color || null,
        variantSize: size?.size || null,
        variantImage: variant?.images || null,
        stock: size?.stock ?? product?.countInStock ?? 0,
        qty: 1,
      }),
    );
    dispatch(openCart());
    setAdding(true);
    toast.success(`${product.name} added to your bag`);
    setTimeout(() => setAdding(false), 1200);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
    >
      <div className="relative">
      <Link
        to={`/product/${product._id}`}
        data-cursor="View"
        className="media media-zoom aspect-[4/5] w-full rounded-card"
      >
        <img
          src={primary}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={(event) => {
            event.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {secondary ? (
          <img
            src={secondary}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity
              duration-700 ease-smooth group-hover:opacity-100"
          />
        ) : null}

        {/* Badges */}
        <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col items-start gap-2">
          {onSale ? (
            <span className="rounded-pill bg-accent px-3 py-1 font-mono text-micro uppercase text-white">
              Sale
            </span>
          ) : null}
          {soldOut ? (
            <span className="rounded-pill bg-ink px-3 py-1 font-mono text-micro uppercase text-paper">
              Sold out
            </span>
          ) : null}
        </div>
      </Link>

      {/* Quick add — slides up over the image on hover, and is always visible
          on touch, where there is no hover to reveal it. */}
      {!soldOut ? (
        <div
          className="pointer-events-none absolute inset-x-2 bottom-2 z-10 translate-y-3 opacity-0
            transition-all duration-500 ease-smooth group-hover:pointer-events-auto
            group-hover:translate-y-0 group-hover:opacity-100 max-lg:pointer-events-auto
            max-lg:translate-y-0 max-lg:opacity-100"
        >
          {sizes.length > 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-1 rounded-pill bg-paper-pure/90 p-1.5 backdrop-blur">
              {sizes.map((size) => (
                <button
                  key={size.size}
                  type="button"
                  onClick={() => add(size)}
                  className="min-w-9 rounded-pill px-2.5 py-1.5 text-xs font-medium text-ink
                    transition-colors duration-200 hover:bg-ink hover:text-paper"
                >
                  {size.size}
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => add(null)}
              className="w-full rounded-pill bg-paper-pure/90 py-2.5 text-xs font-medium
                text-ink backdrop-blur transition-colors duration-200 hover:bg-ink hover:text-paper"
            >
              {adding ? "Added" : "Add to bag"}
            </button>
          )}
        </div>
      ) : null}
      </div>

      <div className="flex items-start justify-between gap-4 pt-5">
        <div className="min-w-0">
          <p className="eyebrow truncate">{categoryLabel(product, categoryNames) || "Essentials"}</p>
          {/* Catalogue names run long, so they wrap to two lines rather than
              being cut mid-word by a single-line truncate. */}
          <h3 className="mt-2 text-base font-medium leading-snug tracking-tight">
            <Link
              to={`/product/${product._id}`}
              className="line-clamp-2 transition-opacity duration-300 hover:opacity-60"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-base tabular-nums">{formatKD(price)}</p>
          {onSale ? (
            <p className="mt-0.5 text-xs tabular-nums text-ink-faint line-through">
              {formatKD(listPrice(product))}
            </p>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

/** Placeholder with the card's exact geometry, so the grid never reflows. */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="skeleton aspect-[4/5] w-full rounded-card" />
      <div className="flex items-start justify-between gap-4 pt-5">
        <div className="w-full space-y-2">
          <div className="skeleton h-2.5 w-20 rounded-pill" />
          <div className="skeleton h-4 w-2/3 rounded-pill" />
        </div>
        <div className="skeleton h-4 w-16 shrink-0 rounded-pill" />
      </div>
    </div>
  );
}
