import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";

import { closeCart } from "../redux/slices/uiSlice";
import { removeFromCart, updateCart } from "../redux/slices/cartSlice";
import { useGetDeliveryStatusQuery } from "../redux/queries/productApi";
import {
  FALLBACK_IMAGE,
  cartCount,
  cartLineKey,
  cartSubtotal,
  formatKD,
  minOrderOf,
  productImage,
  toNumber,
  unitPrice,
} from "../utils/product";

const EASE = [0.22, 1, 0.36, 1];

function QuantityStepper({ item }) {
  const dispatch = useDispatch();
  const qty = toNumber(item.qty);
  // `stock` is captured when the line is added; fall back to a sane cap so a
  // legacy cart entry without it is not stuck at its current quantity.
  const max = toNumber(item.stock, 99) || 99;

  const set = (next) =>
    dispatch(
      updateCart({
        _id: item._id,
        variantId: item.variantId ?? null,
        variantSize: item.variantSize ?? null,
        qty: next,
      }),
    );

  return (
    <div className="flex items-center gap-3 rounded-pill border border-ink-line px-2 py-1">
      <button
        type="button"
        onClick={() => set(qty - 1)}
        aria-label="Decrease quantity"
        className="grid h-6 w-6 place-items-center rounded-full transition-colors hover:bg-paper-deep"
      >
        <Minus size={13} strokeWidth={1.5} />
      </button>
      <span className="w-4 text-center font-mono text-xs tabular-nums">{qty}</span>
      <button
        type="button"
        onClick={() => set(qty + 1)}
        disabled={qty >= max}
        aria-label="Increase quantity"
        className="grid h-6 w-6 place-items-center rounded-full transition-colors
          hover:bg-paper-deep disabled:opacity-30"
      >
        <Plus size={13} strokeWidth={1.5} />
      </button>
    </div>
  );
}

export default function CartDrawer() {
  const dispatch = useDispatch();
  const open = useSelector((state) => state.ui.cartOpen);
  const items = useSelector((state) => state.cart.cartItems);
  const { data: deliveryStatus } = useGetDeliveryStatusQuery();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && dispatch(closeCart());
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dispatch]);

  const subtotal = cartSubtotal(items);
  const minimum = minOrderOf(deliveryStatus);
  const short = minimum > 0 ? Math.max(0, minimum - subtotal) : 0;
  const progress = minimum > 0 ? Math.min(100, (subtotal / minimum) * 100) : 100;

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Your bag">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={() => dispatch(closeCart())}
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[30rem] flex-col bg-paper shadow-2xl"
          >
            <header className="flex items-center justify-between px-6 py-6">
              <div className="flex items-baseline gap-3">
                <h2 className="text-lg font-medium tracking-tight">Your bag</h2>
                <span className="font-mono text-micro text-ink-faint">
                  {cartCount(items)} item{cartCount(items) === 1 ? "" : "s"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(closeCart())}
                aria-label="Close bag"
                className="p-1 transition-opacity hover:opacity-60"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </header>

            {/* Free-delivery / minimum-order meter */}
            {minimum > 0 ? (
              <div className="px-6 pb-5">
                <p className="text-xs text-ink-muted">
                  {short > 0 ? (
                    <>
                      Add <span className="text-ink">{formatKD(short)}</span> to reach the minimum
                      order.
                    </>
                  ) : (
                    "Minimum order reached — you're ready to check out."
                  )}
                </p>
                <div className="mt-3 h-px w-full bg-ink-line">
                  <motion.div
                    className="h-px bg-ink"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.8, ease: EASE }}
                  />
                </div>
              </div>
            ) : null}

            <div className="flex-1 overflow-y-auto border-t border-ink-line">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-6 px-10 text-center">
                  <p className="font-serif text-3xl italic text-ink">Nothing here yet.</p>
                  <p className="max-w-xs text-sm text-ink-muted">
                    Your bag is waiting. Start with the pieces everything else is built around.
                  </p>
                  <Link to="/shop" onClick={() => dispatch(closeCart())} className="btn btn-primary">
                    <span>Browse the shop</span>
                  </Link>
                </div>
              ) : (
                <ul>
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={cartLineKey(item)}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="overflow-hidden border-b border-ink-line"
                      >
                        <div className="flex gap-4 px-6 py-5">
                          <Link
                            to={`/product/${item._id}`}
                            onClick={() => dispatch(closeCart())}
                            className="media h-28 w-[5.5rem] shrink-0 rounded-xl"
                          >
                            <img
                              src={productImage(item)}
                              alt={item.name}
                              onError={(event) => {
                                event.currentTarget.src = FALLBACK_IMAGE;
                              }}
                              className="h-full w-full object-cover"
                            />
                          </Link>

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{item.name}</p>
                                <p className="mt-1 font-mono text-micro uppercase text-ink-faint">
                                  {[item.variantColor, item.variantSize]
                                    .filter(Boolean)
                                    .join(" · ") || "One size"}
                                </p>
                              </div>
                              <p className="shrink-0 text-sm tabular-nums">
                                {formatKD(unitPrice(item) * toNumber(item.qty))}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-3">
                              <QuantityStepper item={item} />
                              <button
                                type="button"
                                onClick={() =>
                                  dispatch(
                                    removeFromCart({
                                      _id: item._id,
                                      variantId: item.variantId ?? null,
                                      variantSize: item.variantSize ?? null,
                                    }),
                                  )
                                }
                                className="link-wipe text-xs text-ink-faint"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 ? (
              <footer className="border-t border-ink-line px-6 py-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-ink-muted">Subtotal</span>
                  <span className="text-lg tabular-nums">{formatKD(subtotal)}</span>
                </div>
                <p className="mt-2 text-xs text-ink-faint">
                  Delivery is calculated at checkout. Free returns within 14 days.
                </p>

                <div className="mt-5 grid gap-2">
                  <Link
                    to="/checkout"
                    onClick={() => dispatch(closeCart())}
                    className="btn btn-primary w-full"
                  >
                    <span>Checkout</span>
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => dispatch(closeCart())}
                    className="btn btn-ghost w-full"
                  >
                    <span>View bag</span>
                  </Link>
                </div>
              </footer>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
