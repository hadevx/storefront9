import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-toastify";
import { Check, Minus, Plus, ShieldCheck, Truck, Undo2 } from "lucide-react";

import Transition from "../components/Transition";
import Accordion from "../components/Accordion";
import Magnetic from "../components/motion/Magnetic";
import Reveal from "../components/motion/Reveal";
import SplitHeading from "../components/motion/SplitHeading";
import ProductCard, { ProductCardSkeleton } from "../components/ProductCard";
import { PageLoader } from "../components/Spinner";

import { addToCart } from "../redux/slices/cartSlice";
import { openCart } from "../redux/slices/uiSlice";
import {
  useGetAllProductsQuery,
  useGetProductByIdQuery,
} from "../redux/queries/productApi";
import { useCategoryNames } from "../hooks/useCategoryNames";
import {
  FALLBACK_IMAGE,
  assetUrl,
  categoryLabel,
  formatKD,
  hasRealDiscount,
  listPrice,
  productImage,
  toNumber,
  unitPrice,
} from "../utils/product";

const EASE = [0.22, 1, 0.36, 1];

const categoryIdOf = (product) =>
  typeof product?.category === "object" ? product?.category?._id : product?.category;

export default function Product() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const categoryNames = useCategoryNames();

  const { data: product, isLoading, isError } = useGetProductByIdQuery(id);
  const { data: allProducts } = useGetAllProductsQuery();

  const [variant, setVariant] = useState(null);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // Reset the whole selection whenever the product changes — carrying a size
  // across products let a customer add a size the new product does not stock.
  useEffect(() => {
    if (!product) return;
    const first = product.variants?.[0] || null;
    setVariant(first);
    setSize(first?.sizes?.find((s) => toNumber(s.stock) > 0) || first?.sizes?.[0] || null);
    setQty(1);
  }, [product, id]);

  const images = useMemo(() => {
    const urls = (list) => (list || []).map((image) => assetUrl(image?.url)).filter(Boolean);
    const fromVariant = urls(variant?.images);
    const fromProduct = urls(product?.image);
    const merged = fromVariant.length > 0 ? fromVariant : fromProduct;
    return merged.length > 0 ? merged : [productImage(product)];
  }, [variant, product]);

  const related = useMemo(() => {
    const list = Array.isArray(allProducts) ? allProducts : [];
    const current = categoryIdOf(product);
    return list
      .filter((item) => item._id !== id)
      .sort((a, b) => {
        const aMatch = String(categoryIdOf(a)) === String(current) ? -1 : 0;
        const bMatch = String(categoryIdOf(b)) === String(current) ? -1 : 0;
        return aMatch - bMatch;
      })
      .slice(0, 4);
  }, [allProducts, product, id]);

  if (isLoading) return <PageLoader />;

  if (isError || !product) {
    return (
      <Transition>
        <main className="grid min-h-screen place-items-center px-6 text-center">
          <div>
            <p className="eyebrow">404</p>
            <h1 className="mt-6 font-serif text-4xl italic">We cannot find that piece.</h1>
            <Link to="/shop" className="btn btn-primary mt-10">
              <span>Back to the shop</span>
            </Link>
          </div>
        </main>
      </Transition>
    );
  }

  const sizes = variant?.sizes || [];
  const stock = variant ? toNumber(size?.stock) : toNumber(product.countInStock);
  const soldOut = stock <= 0;
  const price = unitPrice(product);
  const onSale = hasRealDiscount(product);
  const needsSize = sizes.length > 0 && !size;

  const handleAdd = () => {
    if (soldOut) return;
    if (needsSize) {
      toast.error("Choose a size first");
      return;
    }

    dispatch(
      addToCart({
        ...product,
        variantId: variant?._id || null,
        variantColor: variant?.color || null,
        variantSize: size?.size || null,
        variantImage: variant?.images || null,
        stock,
        qty,
      }),
    );
    dispatch(openCart());
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <Transition>
      <main className="pt-[var(--nav-h)]">
        <div className="shell grid gap-10 pt-10 lg:grid-cols-12 lg:gap-gutter">
          {/* Gallery — a scrolling column on desktop, a snapping carousel on
              small screens where a stack would be an endless scroll. */}
          <div className="lg:col-span-7">
            <div
              className="no-scrollbar -mx-gutter flex snap-x snap-mandatory gap-3 overflow-x-auto
                px-gutter sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0"
            >
              {images.map((src, index) => (
                <motion.div
                  key={`${src}-${index}`}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: index * 0.08, ease: EASE }}
                  className={`media aspect-[4/5] w-[84vw] shrink-0 snap-start rounded-card
                    sm:w-auto sm:shrink ${
                      images.length === 1 || index === 0 ? "sm:col-span-2 sm:aspect-[16/11]" : ""
                    }`}
                >
                  <img
                    src={src}
                    alt={`${product.name} — view ${index + 1}`}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    onError={(event) => {
                      event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Buy panel */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)]">
              <p className="eyebrow">
                <Link to="/shop" className="link-wipe">
                  Shop
                </Link>
                {" / "}
                {categoryLabel(product, categoryNames) || "Essentials"}
              </p>

              <SplitHeading
                as="h1"
                animateOnScroll={false}
                delay={0.1}
                className="mt-5 text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.03] tracking-tight"
              >
                {product.name}
              </SplitHeading>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-xl tabular-nums">{formatKD(price)}</span>
                {onSale ? (
                  <>
                    <span className="text-sm tabular-nums text-ink-faint line-through">
                      {formatKD(listPrice(product))}
                    </span>
                    <span className="rounded-pill bg-accent-soft px-2.5 py-1 font-mono text-micro uppercase text-accent">
                      Save {formatKD(listPrice(product) - price)}
                    </span>
                  </>
                ) : null}
              </div>

              {product.description ? (
                <p className="mt-6 max-w-prose text-pretty text-sm leading-relaxed text-ink-muted">
                  {product.description}
                </p>
              ) : null}

              {/* Colour */}
              {product.variants?.length > 1 ? (
                <div className="mt-10">
                  <div className="flex items-baseline justify-between">
                    <p className="field-label mb-0">Colour</p>
                    <span className="text-xs text-ink-muted">{variant?.color}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.variants.map((option) => (
                      <button
                        key={option._id}
                        type="button"
                        onClick={() => {
                          setVariant(option);
                          setSize(
                            option.sizes?.find((s) => toNumber(s.stock) > 0) ||
                              option.sizes?.[0] ||
                              null,
                          );
                        }}
                        className={`overflow-hidden rounded-xl border p-1 transition-colors duration-300 ${
                          variant?._id === option._id
                            ? "border-ink"
                            : "border-ink-line hover:border-ink-faint"
                        }`}
                        aria-label={option.color}
                        aria-pressed={variant?._id === option._id}
                      >
                        <span className="block h-12 w-12 overflow-hidden rounded-lg bg-paper-deep">
                          <img
                            src={assetUrl(option.images?.[0]?.url) || FALLBACK_IMAGE}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Size */}
              {sizes.length > 0 ? (
                <div className="mt-8">
                  <div className="flex items-baseline justify-between">
                    <p className="field-label mb-0">Size</p>
                    <span className="text-xs text-ink-muted">
                      {stock > 0 && stock <= 5 ? `Only ${stock} left` : "True to size"}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {sizes.map((option) => {
                      const out = toNumber(option.stock) <= 0;
                      return (
                        <button
                          key={option.size}
                          type="button"
                          disabled={out}
                          onClick={() => {
                            setSize(option);
                            setQty(1);
                          }}
                          className={`rounded-xl border py-3 text-sm transition-colors duration-300 ${
                            size?.size === option.size
                              ? "border-ink bg-ink text-paper"
                              : "border-ink-line text-ink hover:border-ink"
                          } ${out ? "cursor-not-allowed text-ink-faint line-through opacity-50 hover:border-ink-line" : ""}`}
                        >
                          {option.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Quantity + add */}
              <div className="mt-8 flex items-center gap-3">
                <div className="flex items-center gap-4 rounded-pill border border-ink-line px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="Decrease quantity"
                    className="transition-opacity disabled:opacity-30"
                  >
                    <Minus size={14} strokeWidth={1.5} />
                  </button>
                  <span className="w-5 text-center font-mono text-sm tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(stock || 1, q + 1))}
                    disabled={qty >= stock}
                    aria-label="Increase quantity"
                    className="transition-opacity disabled:opacity-30"
                  >
                    <Plus size={14} strokeWidth={1.5} />
                  </button>
                </div>

                <Magnetic strength={0.2} className="flex-1">
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={soldOut}
                    className="btn btn-primary w-full"
                  >
                    <span className="flex items-center gap-2">
                      <AnimatePresence mode="wait" initial={false}>
                        {added ? (
                          <motion.span
                            key="added"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25 }}
                            className="flex items-center gap-2"
                          >
                            <Check size={16} strokeWidth={2} /> Added to bag
                          </motion.span>
                        ) : (
                          <motion.span
                            key="add"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25 }}
                          >
                            {soldOut ? "Sold out" : `Add to bag — ${formatKD(price * qty)}`}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                </Magnetic>
              </div>

              {/* Reassurance */}
              <ul className="mt-8 grid gap-3 border-t border-ink-line pt-6 text-xs text-ink-muted">
                <li className="flex items-center gap-3">
                  <Truck size={15} strokeWidth={1.5} /> Dispatched within 24 hours
                </li>
                <li className="flex items-center gap-3">
                  <Undo2 size={15} strokeWidth={1.5} /> Free returns for 14 days
                </li>
                <li className="flex items-center gap-3">
                  <ShieldCheck size={15} strokeWidth={1.5} /> Two-year repair promise
                </li>
              </ul>

              <Accordion
                className="mt-10"
                items={[
                  {
                    q: "Materials & fit",
                    a: `Cut from 100% combed cotton with a relaxed shoulder and a straight body. ${
                      sizes.length > 0
                        ? `Available in ${sizes.map((s) => s.size).join(", ")}.`
                        : "One size."
                    } If you are between sizes, take the smaller one — it will not shrink.`,
                  },
                  {
                    q: "Delivery & returns",
                    a: "Orders placed before 4pm are dispatched the same working day, and arrive in three to five working days inside Kuwait. Returns are free for fourteen days with the prepaid label in your box.",
                  },
                  {
                    q: "Care",
                    a: "Cold wash inside out with like colours, dry flat in the shade, warm iron if you must. Skip the tumble dryer and this will hold its shape for years.",
                  },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Related */}
        <section className="section shell">
          <div className="flex items-end justify-between gap-6 pb-12">
            <SplitHeading className="max-w-[16ch] text-title font-medium">
              Wears well with these.
            </SplitHeading>
            <Reveal delay={0.1}>
              <Link to="/shop" className="link-wipe text-sm text-ink-muted">
                Shop everything
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter">
            {related.length > 0
              ? related.map((item, index) => (
                  <ProductCard key={item._id} product={item} index={index} />
                ))
              : Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)}
          </div>
        </section>
      </main>
    </Transition>
  );
}
