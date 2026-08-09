// Shared product helpers.
//
// Price and image resolution live here and nowhere else: when the copies were
// spread across the pages they drifted, and the checkout total ended up
// ignoring the discount that every price shown to the customer applied. One
// implementation means the displayed total and the charged total cannot
// disagree.

// Inline placeholder so a missing image renders a neutral tile instead of a
// broken-image icon (there is no /fallback.jpg in public/).
export const FALLBACK_IMAGE =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
       <rect width="800" height="1000" fill="#dedbd2"/>
       <path d="M300 430h200v140H300z" fill="none" stroke="#a8a49a" stroke-width="12"/>
       <circle cx="352" cy="474" r="18" fill="#a8a49a"/>
       <path d="M300 545l70-58 60 50 45-32 25 21v44H300z" fill="#a8a49a"/>
     </svg>`,
  );

/**
 * Upload URLs come back over plain http. On an https deployment the browser
 * blocks those as mixed content and every photo silently disappears, so the
 * scheme is upgraded here — the host serves both.
 */
export const assetUrl = (url) =>
  typeof url === "string" && url.startsWith("http://") ? `https://${url.slice(7)}` : url;

/** First usable image for a product or a cart line. */
export const productImage = (p) =>
  assetUrl(
    p?.variantImage?.[0]?.url || p?.image?.[0]?.url || p?.variants?.[0]?.images?.[0]?.url,
  ) || FALLBACK_IMAGE;

/** Coerce anything the API might send (string, null, "12.5") into a number. */
export const toNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Price actually charged for one unit — the discounted price when the product
 * is genuinely on sale, the list price otherwise.
 *
 * The API stores `discountedPrice: 0` as its "unset" value, so a product with
 * `hasDiscount` enabled but no sale price would otherwise be sold for nothing.
 * Anything that isn't a positive number below the list price is ignored.
 */
export const unitPrice = (item) => {
  const list = toNumber(item?.price);
  if (!item?.hasDiscount) return list;

  const discounted = Number(item?.discountedPrice);
  if (!Number.isFinite(discounted) || discounted <= 0 || discounted > list) return list;
  return discounted;
};

/** True only when a real sale price should be advertised. */
export const hasRealDiscount = (item) =>
  Boolean(item?.hasDiscount) && unitPrice(item) < toNumber(item?.price);

/** Undiscounted price, for the struck-through "was" figure. */
export const listPrice = (item) => toNumber(item?.price);

/** Sum of every line in the cart, discounts applied. */
export const cartSubtotal = (items = []) =>
  items.reduce((acc, item) => acc + unitPrice(item) * toNumber(item?.qty), 0);

/** Total units in the cart. */
export const cartCount = (items = []) =>
  items.reduce((acc, item) => acc + toNumber(item?.qty), 0);

/** Shipping fee from the /api/delivery payload (an array of 0 or 1 entries). */
export const shippingFeeOf = (deliveryStatus) =>
  toNumber(deliveryStatus?.[0]?.shippingFee);

/** Minimum order value required before checkout unlocks (0 = no minimum). */
export const minOrderOf = (deliveryStatus) =>
  toNumber(deliveryStatus?.[0]?.minDeliveryCost);

/** Format a KWD amount. Kuwaiti dinar conventionally uses 3 decimals. */
export const formatKD = (value) => `${toNumber(value).toFixed(3)} KD`;

/** Arabic-facing variant of {@link formatKD}. */
export const formatKDAr = (value) => `${toNumber(value).toFixed(3)} د.ك`;

// A bare Mongo ObjectId, i.e. a category that came back unpopulated.
const OBJECT_ID = /^[a-f\d]{24}$/i;

/**
 * Human-readable category name.
 *
 * /api/products/all returns `category` as an unpopulated ObjectId, so reading
 * it directly printed a 24-char hex string on the product cards. Pass the
 * id→name map from `useCategoryNames()` to resolve it; without a match we
 * render nothing rather than an id.
 */
export const categoryLabel = (product, namesById) => {
  const category = product?.category;
  if (!category) return "";
  if (typeof category === "object") return category?.name || "";

  const raw = String(category);
  if (OBJECT_ID.test(raw)) return namesById?.[raw] || "";
  return raw;
};

/** Stable identity for a cart line: product + variant + size. */
export const cartLineKey = (item) =>
  `${item?._id}-${item?.variantId ?? "null"}-${item?.variantSize ?? "null"}`;
