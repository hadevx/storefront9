import { Link, useParams } from "react-router-dom";
import { Check, Package, Truck } from "lucide-react";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/motion/Reveal";
import { PageLoader } from "../components/Spinner";
import { useGetOrderQuery } from "../redux/queries/orderApi";
import { FALLBACK_IMAGE, formatKD, productImage, toNumber } from "../utils/product";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "—";

export default function Order() {
  const { orderId } = useParams();
  const { data: order, isLoading, isError } = useGetOrderQuery(orderId);

  if (isLoading) return <PageLoader />;

  if (isError || !order) {
    return (
      <Transition>
        <main className="grid min-h-screen place-items-center px-6 text-center">
          <div>
            <p className="eyebrow">Order</p>
            <h1 className="mt-6 font-serif text-4xl italic">We cannot find that order.</h1>
            <Link to="/profile" className="btn btn-primary mt-10">
              <span>Your orders</span>
            </Link>
          </div>
        </main>
      </Transition>
    );
  }

  const steps = [
    { label: "Order placed", done: true, at: formatDate(order.createdAt), Icon: Check },
    {
      label: order.isPaid ? "Payment received" : "Payment on delivery",
      done: Boolean(order.isPaid) || order.paymentMethod === "cash",
      at: order.isPaid ? formatDate(order.paidAt) : "Due on arrival",
      Icon: Package,
    },
    {
      label: order.isDelivered ? "Delivered" : "On its way",
      done: Boolean(order.isDelivered),
      at: order.isDelivered ? formatDate(order.deliveredAt) : "3–5 working days",
      Icon: Truck,
    },
  ];

  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow={`Order #${String(order._id).slice(-8).toUpperCase()}`}
          title="Thank you. It's on its way."
          lead="A confirmation is on its way to your inbox. You can follow the progress of this
            order here at any time."
        />

        <section className="shell pb-section">
          {/* Progress */}
          <Reveal className="grid gap-px overflow-hidden rounded-card bg-ink-line sm:grid-cols-3">
            {steps.map(({ label, done, at, Icon }) => (
              <div key={label} className="bg-paper p-7">
                <span
                  className={`grid h-9 w-9 place-items-center rounded-full ${
                    done ? "bg-ink text-paper" : "border border-ink-line text-ink-faint"
                  }`}
                >
                  <Icon size={15} strokeWidth={1.5} />
                </span>
                <p className="mt-5 text-sm font-medium">{label}</p>
                <p className="mt-1 font-mono text-micro uppercase text-ink-faint">{at}</p>
              </div>
            ))}
          </Reveal>

          <div className="mt-16 grid gap-16 lg:grid-cols-12 lg:gap-gutter">
            {/* Items */}
            <div className="lg:col-span-7">
              <h2 className="text-lg font-medium tracking-tight">What you ordered</h2>
              <ul className="mt-6 border-t border-ink-line">
                {(order.orderItems || []).map((item, index) => (
                  <li key={`${item.product}-${index}`} className="flex gap-5 border-b border-ink-line py-5">
                    <div className="media h-24 w-20 shrink-0 rounded-xl">
                      <img
                        src={productImage(item)}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{item.name}</p>
                        <p className="mt-1.5 font-mono text-micro uppercase text-ink-faint">
                          {[item.variantColor, item.variantSize].filter(Boolean).join(" · ") ||
                            "One size"}{" "}
                          × {toNumber(item.qty)}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm tabular-nums">
                        {formatKD(toNumber(item.price) * toNumber(item.qty))}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Summary */}
            <div className="lg:col-span-4 lg:col-start-9">
              <div className="rounded-card bg-paper-deep p-8">
                <h2 className="text-lg font-medium tracking-tight">Summary</h2>

                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Items</dt>
                    <dd className="tabular-nums">{formatKD(order.itemsPrice)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Delivery</dt>
                    <dd className="tabular-nums">{formatKD(order.shippingPrice)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Payment</dt>
                    <dd className="capitalize">{order.paymentMethod || "—"}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex items-baseline justify-between border-t border-ink-line pt-5">
                  <span className="text-sm">Total</span>
                  <span className="text-xl tabular-nums">{formatKD(order.totalPrice)}</span>
                </div>
              </div>

              <div className="mt-6 rounded-card border border-ink-line p-8">
                <h3 className="font-mono text-micro uppercase text-ink-faint">Delivering to</h3>
                <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                  {[
                    order.shippingAddress?.house,
                    order.shippingAddress?.street && `Street ${order.shippingAddress.street}`,
                    order.shippingAddress?.block && `Block ${order.shippingAddress.block}`,
                    order.shippingAddress?.city,
                    order.shippingAddress?.governorate,
                  ]
                    .filter(Boolean)
                    .join(", ") || "No address on file"}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/shop" className="btn btn-primary">
                  <span>Keep shopping</span>
                </Link>
                <Link to="/profile" className="btn btn-ghost">
                  <span>All orders</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Transition>
  );
}
