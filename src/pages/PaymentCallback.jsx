import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import Transition from "../components/Transition";
import Spinner from "../components/Spinner";
import { apiUrl } from "../config";

/**
 * Landing page the Tap gateway redirects back to. It verifies the charge with
 * our own backend rather than trusting the query string, then forwards the
 * customer to their order.
 */
export default function PaymentCallback() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const tapId = params.get("tap_id");

  const [error, setError] = useState(null);

  useEffect(() => {
    if (!tapId) {
      setError("This payment link is missing its reference.");
      return undefined;
    }

    let cancelled = false;

    const verify = async () => {
      try {
        // Absolute: in production the app is served from a different origin
        // than the API, so a bare "/api/…" would hit the static host.
        const response = await fetch(apiUrl(`/api/payment/verify/${tapId}`), {
          credentials: "include",
        });
        const data = await response.json();
        if (cancelled) return;

        if (response.ok && data?.status === "success") {
          toast.success("Payment received — thank you!");
          navigate(`/order/${data.orderId}`, { replace: true });
        } else {
          setError("That payment was declined or cancelled.");
        }
      } catch {
        if (!cancelled) setError("We could not confirm that payment.");
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [tapId, navigate]);

  return (
    <Transition>
      <main className="grid min-h-screen place-items-center px-gutter text-center">
        {error ? (
          <div className="max-w-md">
            <p className="eyebrow">Payment</p>
            <h1 className="mt-6 font-serif text-4xl italic">{error}</h1>
            <p className="mt-5 text-sm text-ink-muted">
              Nothing has been charged. If you believe this is wrong, contact us with the reference{" "}
              <span className="font-mono">{tapId || "—"}</span> and we will look into it.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link to="/checkout" className="btn btn-primary">
                <span>Try again</span>
              </Link>
              <Link to="/contact" className="btn btn-ghost">
                <span>Contact us</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5">
            <Spinner className="h-6 w-6 text-ink" />
            <p className="text-sm text-ink-muted">Confirming your payment…</p>
          </div>
        )}
      </main>
    </Transition>
  );
}
