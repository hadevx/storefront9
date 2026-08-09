import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";

import { closeSearch } from "../redux/slices/uiSlice";
import { useGetAllProductsQuery } from "../redux/queries/productApi";
import { FALLBACK_IMAGE, formatKD, productImage, unitPrice } from "../utils/product";

const EASE = [0.22, 1, 0.36, 1];

const SUGGESTIONS = ["Hoodie", "Tee", "Cotton", "Black", "Oversized"];

export default function SearchOverlay() {
  const dispatch = useDispatch();
  const open = useSelector((state) => state.ui.searchOpen);
  const inputRef = useRef(null);
  const [term, setTerm] = useState("");

  // The catalogue is small enough to filter on the client, which makes the
  // results feel instant. Fetched only once the overlay is first opened.
  const { data, isLoading } = useGetAllProductsQuery(undefined, { skip: !open });
  const products = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && dispatch(closeSearch());
    document.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, [open, dispatch]);

  useEffect(() => {
    if (!open) setTerm("");
  }, [open]);

  const results = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (query.length < 2) return [];
    return products
      .filter((product) =>
        [product?.name, product?.description, product?.brand]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(query)),
      )
      .slice(0, 6);
  }, [term, products]);

  const close = () => dispatch(closeSearch());

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Search">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={close}
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="absolute inset-x-0 top-0 bg-paper"
          >
            <div className="shell py-6">
              <div className="flex items-center gap-4 border-b border-ink-line pb-4">
                <Search size={20} strokeWidth={1.5} className="shrink-0 text-ink-faint" />
                <input
                  ref={inputRef}
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Search for a piece…"
                  className="w-full bg-transparent text-lead outline-none placeholder:text-ink-faint"
                />
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close search"
                  className="p-1 transition-opacity hover:opacity-60"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto pt-6">
                {term.trim().length < 2 ? (
                  <div className="flex flex-wrap items-center gap-2 pb-4">
                    <span className="eyebrow mr-2">Try</span>
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setTerm(suggestion)}
                        className="rounded-pill border border-ink-line px-4 py-2 text-sm text-ink-muted
                          transition-colors hover:border-ink hover:text-ink"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                ) : isLoading ? (
                  <p className="pb-4 text-sm text-ink-faint">Searching…</p>
                ) : results.length === 0 ? (
                  <p className="pb-4 text-sm text-ink-muted">
                    Nothing matches “{term}”. Try a broader word, or{" "}
                    <Link to="/shop" onClick={close} className="link-wipe text-ink">
                      browse everything
                    </Link>
                    .
                  </p>
                ) : (
                  <ul className="divide-y divide-ink-line">
                    {results.map((product) => (
                      <li key={product._id}>
                        <Link
                          to={`/product/${product._id}`}
                          onClick={close}
                          className="group flex items-center gap-4 py-3"
                        >
                          <div className="media h-16 w-14 shrink-0 rounded-lg">
                            <img
                              src={productImage(product)}
                              alt=""
                              onError={(event) => {
                                event.currentTarget.src = FALLBACK_IMAGE;
                              }}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="flex-1 truncate text-sm transition-transform
                            duration-500 ease-smooth group-hover:translate-x-1">
                            {product.name}
                          </span>
                          <span className="shrink-0 text-sm tabular-nums text-ink-muted">
                            {formatKD(unitPrice(product))}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
