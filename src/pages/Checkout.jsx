import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { Banknote, CreditCard, Lock, PencilLine } from "lucide-react";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import AddressForm from "../components/AddressForm";
import Spinner from "../components/Spinner";
import Reveal from "../components/motion/Reveal";

import { useGetAddressQuery } from "../redux/queries/userApi";
import { useGetDeliveryStatusQuery } from "../redux/queries/productApi";
import { usePayment } from "../hooks/usePayment";
import { FALLBACK_IMAGE, formatKD, productImage, toNumber, unitPrice } from "../utils/product";

const PAYPAL_CLIENT_ID =
  import.meta.env.VITE_PAYPAL_CLIENT_ID ||
  "AaG8SvBkw84gADg9acITGalTeUzpYR6RXReOjhiLZM1wYJlEOlPgXfxJc7gl83EIazdHz9bhxTKg0PcH";

const METHODS = [
  {
    key: "cash",
    label: "Cash on delivery",
    copy: "Pay the courier when your parcel arrives.",
    Icon: Banknote,
  },
  {
    key: "card",
    label: "Card or PayPal",
    copy: "Charged securely in USD at today's rate.",
    Icon: CreditCard,
  },
];

export default function Checkout() {
  const [method, setMethod] = useState("cash");
  const [editingAddress, setEditingAddress] = useState(false);

  const userInfo = useSelector((state) => state.auth.userInfo);
  const cartItems = useSelector((state) => state.cart.cartItems || []);

  // `skip` avoids requesting /api/users/address/undefined before the id exists.
  const { data: userAddress, isLoading: loadingAddress } = useGetAddressQuery(userInfo?._id, {
    skip: !userInfo?._id,
  });
  const { data: deliveryStatus } = useGetDeliveryStatusQuery();

  // Totals come from the same helper that builds the order payload, so the
  // figure shown here cannot drift from the amount charged.
  const {
    itemsPrice,
    shippingPrice,
    totalAmount,
    amountInUSD,
    loadingCreateOrder,
    loadingCheck,
    handleCashPayment,
    handlePayPalApprove,
    createPayPalOrder,
  } = usePayment(cartItems, userAddress, method, deliveryStatus);

  if (cartItems.length === 0) return <Navigate to="/cart" replace />;

  const busy = loadingCreateOrder || loadingCheck;
  const canOrder = Boolean(userAddress) && !busy;
  const showForm = editingAddress || (!loadingAddress && !userAddress);

  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow={
            <>
              <Link to="/cart" className="link-wipe">
                Bag
              </Link>
              {" / Checkout"}
            </>
          }
          title="Checkout."
        />

        <section className="shell grid gap-16 pb-section lg:grid-cols-12 lg:gap-gutter">
          {/* Left — address and payment */}
          <div className="lg:col-span-7">
            {/* Address */}
            <div className="border-t border-ink-line pt-8">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="eyebrow">Step 01</p>
                  <h2 className="mt-3 text-2xl font-medium tracking-tight">Where it's going</h2>
                </div>
                {userAddress && !editingAddress ? (
                  <button
                    type="button"
                    onClick={() => setEditingAddress(true)}
                    className="flex shrink-0 items-center gap-2 text-sm text-ink-muted"
                  >
                    <PencilLine size={14} strokeWidth={1.5} />
                    <span className="link-wipe">Edit</span>
                  </button>
                ) : null}
              </div>

              <div className="mt-6">
                {loadingAddress ? (
                  <div className="flex items-center gap-3 text-sm text-ink-muted">
                    <Spinner className="h-4 w-4" /> Loading your address…
                  </div>
                ) : showForm ? (
                  <>
                    {!userAddress ? (
                      <p className="mb-6 text-sm text-ink-muted">
                        We do not have an address for you yet. Add one to continue.
                      </p>
                    ) : null}
                    <AddressForm
                      address={userAddress}
                      onSaved={() => setEditingAddress(false)}
                      compact
                    />
                  </>
                ) : (
                  <dl className="grid gap-px overflow-hidden rounded-card bg-ink-line sm:grid-cols-2">
                    {[
                      ["Governorate", userAddress?.governorate],
                      ["City", userAddress?.city],
                      ["Block", userAddress?.block],
                      ["Street", userAddress?.street],
                      ["House", userAddress?.house],
                      ["Contact", userInfo?.phone || userInfo?.email],
                    ].map(([label, value]) => (
                      <div key={label} className="bg-paper px-5 py-4">
                        <dt className="font-mono text-micro uppercase text-ink-faint">{label}</dt>
                        <dd className="mt-1.5 truncate text-sm">{value || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>

            {/* Payment */}
            <div className="mt-14 border-t border-ink-line pt-8">
              <p className="eyebrow">Step 02</p>
              <h2 className="mt-3 text-2xl font-medium tracking-tight">How you'd like to pay</h2>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {METHODS.map(({ key, label, copy, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMethod(key)}
                    aria-pressed={method === key}
                    className={`rounded-card border p-5 text-left transition-colors duration-300 ${
                      method === key
                        ? "border-ink bg-paper-pure"
                        : "border-ink-line hover:border-ink-faint"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.5} />
                    <p className="mt-4 text-sm font-medium">{label}</p>
                    <p className="mt-1.5 text-xs text-ink-muted">{copy}</p>
                  </button>
                ))}
              </div>

              <div className="mt-8">
                {method === "cash" ? (
                  <button
                    type="button"
                    onClick={handleCashPayment}
                    disabled={!canOrder}
                    className="btn btn-primary w-full sm:w-auto"
                  >
                    <span className="flex items-center gap-2">
                      {busy ? <Spinner className="h-4 w-4" /> : null}
                      {busy ? "Placing your order…" : `Place order — ${formatKD(totalAmount)}`}
                    </span>
                  </button>
                ) : !userAddress ? (
                  <p className="text-sm text-accent">Add a shipping address to pay by card.</p>
                ) : (
                  <div className="max-w-md">
                    {/* The PayPal script is mounted here rather than around the
                        app, so visitors who never reach checkout do not load it. */}
                    <PayPalScriptProvider
                      options={{ "client-id": PAYPAL_CLIENT_ID, currency: "USD" }}
                    >
                      <PayPalButtons
                        style={{ layout: "vertical", shape: "pill", height: 48 }}
                        forceReRender={[amountInUSD, method]}
                        createOrder={createPayPalOrder(userInfo, amountInUSD)}
                        onApprove={handlePayPalApprove}
                        onError={() => toast.error("PayPal could not complete that payment")}
                      />
                    </PayPalScriptProvider>
                    <p className="mt-4 text-xs text-ink-faint">
                      Charged as ${amountInUSD} USD — PayPal does not settle in KWD, so the total
                      is converted at today's rate.
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-6 flex items-center gap-2 text-xs text-ink-faint">
                <Lock size={13} strokeWidth={1.5} /> Your payment details never touch our servers.
              </p>
            </div>
          </div>

          {/* Right — order summary */}
          <div className="lg:col-span-4 lg:col-start-9">
            <Reveal className="lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)]">
              <div className="rounded-card bg-paper-deep p-8">
                <h2 className="text-lg font-medium tracking-tight">Your order</h2>

                <ul className="mt-6 space-y-4 border-b border-ink-line pb-6">
                  {cartItems.map((item) => (
                    <li
                      key={`${item._id}-${item.variantId}-${item.variantSize}`}
                      className="flex gap-4"
                    >
                      <div className="media h-16 w-14 shrink-0 rounded-lg">
                        <img
                          src={productImage(item)}
                          alt=""
                          onError={(event) => {
                            event.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm">{item.name}</p>
                        <p className="mt-1 font-mono text-micro uppercase text-ink-faint">
                          {[item.variantColor, item.variantSize].filter(Boolean).join(" · ") ||
                            "One size"}{" "}
                          × {toNumber(item.qty)}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm tabular-nums">
                        {formatKD(unitPrice(item) * toNumber(item.qty))}
                      </p>
                    </li>
                  ))}
                </ul>

                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Subtotal</dt>
                    <dd className="tabular-nums">{formatKD(itemsPrice)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Delivery</dt>
                    <dd className="tabular-nums">
                      {shippingPrice > 0 ? formatKD(shippingPrice) : "Free"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex items-baseline justify-between border-t border-ink-line pt-5">
                  <span className="text-sm">Total</span>
                  <span className="text-xl tabular-nums">{formatKD(totalAmount)}</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
    </Transition>
  );
}
