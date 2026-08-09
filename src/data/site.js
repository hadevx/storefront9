// Everything brand-facing in one place, so the storefront can be re-skinned
// without touching a component.

export const BRAND = {
  name: "AXIOM",
  tagline: "Considered essentials",
  since: "EST. 2019",
  email: "hello@axiom.store",
  phone: "+965 6000 0000",
  address: "Shop 04, Al Hamra Tower, Kuwait City",
};

export const NAV_LINKS = [
  { label: "Shop", to: "/shop" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export const FOOTER_COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All products", to: "/shop" },
      { label: "New arrivals", to: "/shop?sort=new" },
      { label: "On sale", to: "/shop?sort=sale" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "FAQ", to: "/faq" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", to: "/login" },
      { label: "Create account", to: "/register" },
      { label: "Your bag", to: "/cart" },
    ],
  },
];

// The three promises repeated across the hero, the PDP and checkout.
export const SERVICE_POINTS = [
  { title: "Free returns", copy: "Fourteen days, no questions, prepaid label in every box." },
  { title: "Delivered in days", copy: "Dispatched within 24 hours, at your door in three to five." },
  { title: "Made to last", copy: "Natural fibres, reinforced seams, and a two-year repair promise." },
];

export const MARQUEE_WORDS = [
  "Natural fibres",
  "Small batches",
  "Free returns",
  "Made to last",
  "Honest pricing",
];

export const MANIFESTO = [
  {
    year: "01",
    title: "Fewer, better",
    copy: "We release a handful of pieces each season instead of a catalogue. Every one earns its place, or it does not ship.",
  },
  {
    year: "02",
    title: "Honest materials",
    copy: "Combed cotton, heavyweight fleece, real hardware. Nothing engineered to look expensive for one wash.",
  },
  {
    year: "03",
    title: "A fair price",
    copy: "We sell direct, so you pay for the garment and not for four layers of distribution between it and you.",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "The fit is the closest thing to bespoke I have found off a shelf, and it has survived two years of daily wear.",
    name: "Layla A.",
    role: "Architect, Kuwait City",
    image: "/reviews/review-1.jpg",
  },
  {
    quote:
      "Ordered on a Sunday, wearing it by Wednesday. The packaging alone made it feel like a gift to myself.",
    name: "Omar K.",
    role: "Photographer, Dubai",
    image: "/reviews/review-2.jpg",
  },
  {
    quote:
      "I replaced half my wardrobe with four of their pieces and I have not missed a single thing I gave away.",
    name: "Dana S.",
    role: "Product designer, Doha",
    image: "/reviews/review-3.jpg",
  },
];

export const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Orders placed before 4pm are dispatched the same working day. Delivery inside Kuwait takes three to five working days, and you will get a tracking link the moment your parcel leaves us.",
  },
  {
    q: "What is your returns policy?",
    a: "Fourteen days from delivery, on anything unworn with its tags attached. Every order ships with a prepaid return label — drop it off and the refund lands back on your original payment method within five working days.",
  },
  {
    q: "How should I choose a size?",
    a: "Our pieces are cut true to size with a relaxed shoulder. Each product page lists the exact measurements of the garment laid flat, so you can compare against something you already own.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "Card and PayPal through our secure checkout, or cash on delivery anywhere in Kuwait. Nothing is charged until your order is confirmed in stock.",
  },
  {
    q: "How do I care for my pieces?",
    a: "Cold wash, inside out, and dry flat in the shade. Skip the tumble dryer and a heavyweight piece will keep its shape for years rather than seasons.",
  },
];
