import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/motion/Reveal";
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
  shippingFeeOf,
  toNumber,
  unitPrice,
} from "../utils/product";

const EASE = [0.22, 1, 0.36, 1];

export default function Cart() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.cartItems);
  const { data: deliveryStatus } = useGetDeliveryStatusQuery();

  const subtotal = cartSubtotal(items);
  const shipping = shippingFeeOf(deliveryStatus);
  const minimum = minOrderOf(deliveryStatus);
  const belowMinimum = minimum > 0 && subtotal < minimum;

  const setQty = (item, qty) =>
    dispatch(
      updateCart({
        _id: item._id,
        variantId: item.variantId ?? null,
        variantSize: item.variantSize ?? null,
        qty,
      }),
    );

  if (items.length === 0) {
    return (
      <Transition>
        <main>
          <PageHeader
            eyebrow="Your bag"
            title="Your bag is empty."
            lead="Nothing in here yet. Start with the pieces the rest of the wardrobe is built around."
          />
          <div className="shell pb-section">
            <Reveal>
              <Link to="/shop" className="btn btn-primary">
                <span>Browse the shop</span>
              </Link>
            </Reveal>
          </div>
        </main>
      </Transition>
    );
  }

  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow={`${cartCount(items)} item${cartCount(items) === 1 ? "" : "s"}`}
          title="Your bag."
        />

        <section className="shell grid gap-16 pb-section lg:grid-cols-12 lg:gap-gutter">
          {/* Lines */}
          <div className="lg:col-span-7">
            <ul className="border-t border-ink-line">
              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const qty = toNumber(item.qty);
                  const max = toNumber(item.stock, 99) || 99;

                  return (
                    <motion.li
                      key={cartLineKey(item)}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="overflow-hidden border-b border-ink-line"
                    >
                      <div className="flex gap-5 py-6">
                        <Link
                          to={`/product/${item._id}`}
                          className="media h-36 w-28 shrink-0 rounded-xl sm:h-40 sm:w-32"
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
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <h2 className="truncate text-base font-medium">
                                <Link to={`/product/${item._id}`} className="link-wipe">
                                  {item.name}
                                </Link>
                              </h2>
                              <p className="mt-1.5 font-mono text-micro uppercase text-ink-faint">
                                {[item.variantColor, item.variantSize].filter(Boolean).join(" · ") ||
                                  "One size"}
                              </p>
                              <p className="mt-3 text-sm tabular-nums text-ink-muted">
                                {formatKD(unitPrice(item))} each
                              </p>
                            </div>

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
                              aria-label={`Remove ${item.name}`}
                              className="shrink-0 p-1 text-ink-faint transition-colors hover:text-ink"
                            >
                              <X size={16} strokeWidth={1.5} />
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-4 pt-4">
                            <div className="flex items-center gap-4 rounded-pill border border-ink-line px-3 py-2">
                              <button
                                type="button"
                                onClick={() => setQty(item, qty - 1)}
                                aria-label="Decrease quantity"
                              >
                                <Minus size={13} strokeWidth={1.5} />
                              </button>
                              <span className="w-4 text-center font-mono text-xs tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQty(item, qty + 1)}
                                disabled={qty >= max}
                                aria-label="Increase quantity"
                                className="disabled:opacity-30"
                              >
                                <Plus size={13} strokeWidth={1.5} />
                              </button>
                            </div>

                            <p className="text-base tabular-nums">
                              {formatKD(unitPrice(item) * qty)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>

            <Link to="/shop" className="link-wipe mt-8 inline-block text-sm text-ink-muted">
              Continue shopping
            </Link>
          </div>

          {/* Summary */}
          <div className="lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)]">
              <div className="rounded-card bg-paper-deep p-8">
                <h2 className="text-lg font-medium tracking-tight">Summary</h2>

                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Subtotal</dt>
                    <dd className="tabular-nums">{formatKD(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Delivery</dt>
                    <dd className="tabular-nums">
                      {shipping > 0 ? formatKD(shipping) : "Calculated at checkout"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex items-baseline justify-between border-t border-ink-line pt-5">
                  <span className="text-sm">Total</span>
                  <span className="text-xl tabular-nums">{formatKD(subtotal + shipping)}</span>
                </div>

                {belowMinimum ? (
                  <p className="mt-5 rounded-2xl bg-accent-soft px-4 py-3 text-xs text-accent">
                    Add {formatKD(minimum - subtotal)} more to reach the {formatKD(minimum)} minimum
                    order.
                  </p>
                ) : null}

                <Link
                  to="/checkout"
                  aria-disabled={belowMinimum}
                  onClick={(event) => belowMinimum && event.preventDefault()}
                  className={`btn btn-primary mt-6 w-full ${
                    belowMinimum ? "pointer-events-none opacity-40" : ""
                  }`}
                >
                  <span>Checkout</span>
                </Link>

                <p className="mt-4 text-center text-xs text-ink-faint">
                  Secure checkout · Card, PayPal or cash on delivery
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Transition>
  );
}
