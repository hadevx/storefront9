import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { clearCart } from "../redux/slices/cartSlice";
import {
  useCreateOrderMutation,
  usePayOrderMutation,
  useCheckStockMutation,
} from "../redux/queries/orderApi";
import { cartSubtotal, shippingFeeOf, unitPrice, toNumber } from "../utils/product";

const RATE_STORAGE_KEY = "kwdToUsdRate";
const RATE_TTL_MS = 24 * 60 * 60 * 1000;
const FALLBACK_KWD_TO_USD = 3.25;

/** Payload shape POST /api/orders/check-stock expects: a bare array. */
const toStockPayload = (cartItems) =>
  cartItems.map((item) => ({
    productId: item._id,
    variantId: item.variantId || null,
    size: item.variantSize || null,
    qty: toNumber(item.qty),
  }));

/**
 * Order lines for POST /api/orders. `price` must be the price actually charged
 * (discount applied) — the backend stores it verbatim and the order page bills
 * from it.
 */
const toOrderItems = (cartItems) =>
  cartItems.map((item) => ({
    name: item.name,
    qty: toNumber(item.qty),
    image: item.image,
    price: unitPrice(item),
    product: item._id,
    variantId: item.variantId || null,
    variantColor: item.variantColor || null,
    variantSize: item.variantSize || null,
    variantImage: item.variantImage || null,
  }));

const outOfStockMessage = (items) =>
  `Out of stock: ${items
    .map((i) => i.productName || i.name || i.productId)
    .filter(Boolean)
    .join(", ")}`;

export function usePayment(cartItems, userAddress, paymentMethod, deliveryStatus) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [createOrder, { isLoading: loadingCreateOrder }] = useCreateOrderMutation();
  const [payOrder] = usePayOrderMutation();
  const [checkStock, { isLoading: loadingCheck }] = useCheckStockMutation();
  const [exchangeRate, setExchangeRate] = useState(FALLBACK_KWD_TO_USD);

  // Set the moment an order exists. Checkout sends the customer back to the bag
  // whenever the cart is empty, and clearing the cart triggers exactly that
  // while the page transition still has the outgoing checkout mounted — which
  // replaced the order route with /cart. This flag lets checkout tell "empty
  // because nothing was added" apart from "empty because it was just ordered".
  const [placedOrderId, setPlacedOrderId] = useState(null);

  const itemsPrice = useMemo(() => cartSubtotal(cartItems), [cartItems]);
  const shippingPrice = shippingFeeOf(deliveryStatus);
  const totalAmount = itemsPrice + shippingPrice;

  /**
   * Shared guard: never send an order the backend is certain to reject, and
   * never send one without an address (the backend accepts it and the order
   * becomes undeliverable).
   */
  const ensureOrderable = useCallback(async () => {
    if (!cartItems.length) {
      toast.error("Your cart is empty");
      return false;
    }
    if (!userAddress) {
      toast.error("Please add a shipping address before checking out");
      return false;
    }

    const stockResult = await checkStock(toStockPayload(cartItems)).unwrap();
    if (stockResult?.outOfStockItems?.length > 0) {
      toast.error(outOfStockMessage(stockResult.outOfStockItems));
      return false;
    }
    return true;
  }, [cartItems, userAddress, checkStock]);

  const orderPayload = useCallback(
    (extra = {}) => ({
      orderItems: toOrderItems(cartItems),
      shippingAddress: userAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice: totalAmount,
      ...extra,
    }),
    [cartItems, userAddress, paymentMethod, itemsPrice, shippingPrice, totalAmount],
  );

  // Cash on delivery.
  //
  // POST /api/orders already validates stock and decrements it in the same
  // handler, so there is no follow-up stock call here. The previous version
  // called the admin-only /api/products/update-stock afterwards, which 401'd
  // for every customer: the order was created but the error path ran, so the
  // cart was never cleared and the customer saw "Failed to place order".
  const handleCashPayment = async () => {
    try {
      if (!(await ensureOrderable())) return;

      const res = await createOrder(orderPayload()).unwrap();

      setPlacedOrderId(res._id);
      dispatch(clearCart());
      toast.success("Order created successfully");
      // `replace`: the order is placed, so going back should not land on a
      // checkout that can only bounce to the empty bag.
      navigate(`/order/${res._id}`, { replace: true });
    } catch (error) {
      toast.error(error?.data?.message || "Failed to place order");
    }
  };

  // PayPal / card.
  //
  // Capture the money first, then record the order. Creating the order before
  // capture left an unpaid order behind whenever the buyer abandoned the PayPal
  // window or the capture failed.
  const handlePayPalApprove = async (data, actions) => {
    try {
      if (!(await ensureOrderable())) return;

      const details = await actions.order.capture();
      const transaction = details?.purchase_units?.[0]?.payments?.captures?.[0];

      const order = await createOrder(orderPayload({ isPaid: true })).unwrap();

      await payOrder({
        orderId: order._id,
        paymentResult: {
          id: transaction?.id,
          status: transaction?.status,
          update_time: transaction?.update_time,
          // The backend reads `payer.email_address`, so keep it nested.
          payer: { email_address: details?.payer?.email_address },
        },
      }).unwrap();

      setPlacedOrderId(order._id);
      dispatch(clearCart());
      toast.success("Payment received — thank you!");
      navigate(`/order/${order._id}`, { replace: true });
    } catch (error) {
      toast.error(
        error?.data?.message ||
          "Payment could not be completed. If you were charged, please contact support.",
      );
    }
  };

  // KWD → USD for the PayPal amount. Cached for a day; falls back to a fixed
  // rate when the provider is unreachable.
  useEffect(() => {
    let cancelled = false;

    const fetchRate = async () => {
      try {
        const stored = JSON.parse(localStorage.getItem(RATE_STORAGE_KEY) || "null");
        if (stored?.rate && Date.now() - stored.timestamp < RATE_TTL_MS) {
          if (!cancelled) setExchangeRate(stored.rate);
          return;
        }

        const res = await fetch("https://open.er-api.com/v6/latest/KWD");
        const data = await res.json();

        if (data?.result === "success" && data?.rates?.USD) {
          if (!cancelled) setExchangeRate(data.rates.USD);
          localStorage.setItem(
            RATE_STORAGE_KEY,
            JSON.stringify({ rate: data.rates.USD, timestamp: Date.now() }),
          );
        }
      } catch {
        // Keep the fallback rate. Not worth a toast — the customer can still
        // pay, and cash on delivery is unaffected.
      }
    };

    fetchRate();
    return () => {
      cancelled = true;
    };
  }, []);

  const amountInUSD = (totalAmount * exchangeRate).toFixed(2);

  const createPayPalOrder = useCallback(
    (userInfo, amount) => async (data, actions) =>
      actions.order.create({
        purchase_units: [
          {
            description: `Order for ${userInfo?.name || "Customer"}`,
            amount: { currency_code: "USD", value: amount },
          },
        ],
      }),
    [],
  );

  return {
    itemsPrice,
    shippingPrice,
    totalAmount,
    amountInUSD,
    loadingCreateOrder,
    loadingCheck,
    placedOrderId,
    handleCashPayment,
    handlePayPalApprove,
    createPayPalOrder,
  };
}
