import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu as MenuIcon, Search, ShoppingBag, User, X } from "lucide-react";

import { BRAND, NAV_LINKS } from "../data/site";
import { openCart, openSearch, toggleMenu, closeMenu } from "../redux/slices/uiSlice";
import { useGetMainCategoriesWithCountsQuery } from "../redux/queries/productApi";
import { cartCount } from "../utils/product";

const EASE = [0.22, 1, 0.36, 1];

function Wordmark({ className = "" }) {
  return (
    <Link
      to="/"
      aria-label={`${BRAND.name} — home`}
      className={`font-sans text-lg font-medium uppercase tracking-[0.3em] ${className}`}
    >
      {BRAND.name}
    </Link>
  );
}

export default function Nav() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const items = useSelector((state) => state.cart.cartItems);
  const userInfo = useSelector((state) => state.auth.userInfo);
  const menuOpen = useSelector((state) => state.ui.menuOpen);

  const { data: categories } = useGetMainCategoriesWithCountsQuery();
  const [shopOpen, setShopOpen] = useState(false);

  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Condense on scroll, and get out of the way when the reader is moving down
  // the page. The 12px deadband stops trackpad jitter from flickering it.
  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 16);
    if (Math.abs(latest - previous) < 12) return;
    setHidden(latest > previous && latest > 320 && !shopOpen);
  });

  useEffect(() => {
    setShopOpen(false);
    dispatch(closeMenu());
  }, [pathname, dispatch]);

  const count = cartCount(items);
  const mainCategories = Array.isArray(categories) ? categories.slice(0, 8) : [];

  return (
    <motion.header
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.5, ease: EASE }}
      onMouseLeave={() => setShopOpen(false)}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ease-smooth ${
        scrolled || shopOpen
          ? "border-b border-ink-line bg-paper/80 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <nav className="shell flex h-[var(--nav-h)] items-center justify-between gap-6">
        {/* Left — desktop links, mobile menu toggle */}
        <div className="flex flex-1 items-center gap-8">
          <button
            type="button"
            onClick={() => dispatch(toggleMenu())}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="-ml-1 p-1 lg:hidden"
          >
            {menuOpen ? <X size={20} strokeWidth={1.5} /> : <MenuIcon size={20} strokeWidth={1.5} />}
          </button>

          <div className="hidden items-center gap-8 lg:flex">
            <button
              type="button"
              onMouseEnter={() => setShopOpen(true)}
              onFocus={() => setShopOpen(true)}
              onClick={() => navigate("/shop")}
              aria-expanded={shopOpen}
              className="text-sm text-ink-muted transition-colors duration-300 hover:text-ink"
            >
              Shop
            </button>

            {NAV_LINKS.filter((link) => link.to !== "/shop").map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onMouseEnter={() => setShopOpen(false)}
                className={({ isActive }) =>
                  `text-sm transition-colors duration-300 hover:text-ink ${
                    isActive ? "text-ink" : "text-ink-muted"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>

        <Wordmark className="shrink-0" />

        {/* Right — utilities */}
        <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => dispatch(openSearch())}
            aria-label="Search products"
            className="p-2 text-ink transition-opacity duration-300 hover:opacity-60"
          >
            <Search size={18} strokeWidth={1.5} />
          </button>

          <Link
            to={userInfo ? "/profile" : "/login"}
            aria-label={userInfo ? "Your account" : "Sign in"}
            className="hidden p-2 text-ink transition-opacity duration-300 hover:opacity-60 sm:block"
          >
            <User size={18} strokeWidth={1.5} />
          </Link>

          <button
            type="button"
            onClick={() => dispatch(openCart())}
            aria-label={`Your bag, ${count} item${count === 1 ? "" : "s"}`}
            className="relative p-2 text-ink transition-opacity duration-300 hover:opacity-60"
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
            <AnimatePresence>
              {count > 0 ? (
                <motion.span
                  key={count}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-pill
                    bg-ink px-1 font-mono text-[9px] text-paper"
                >
                  {count}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </button>
        </div>
      </nav>

      {/* Mega menu */}
      <AnimatePresence>
        {shopOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="hidden overflow-hidden border-t border-ink-line lg:block"
          >
            <div className="shell grid grid-cols-12 gap-gutter py-12">
              <div className="col-span-3">
                <p className="eyebrow">Collections</p>
                <p className="mt-6 max-w-prose font-serif text-2xl leading-snug text-ink">
                  Everything we make, cut from a short list of materials we trust.
                </p>
                <Link to="/shop" className="link-wipe mt-6 inline-block text-sm text-ink-muted">
                  Browse everything
                </Link>
              </div>

              <div className="col-span-9 grid grid-cols-3 gap-x-gutter gap-y-3">
                {mainCategories.length > 0
                  ? mainCategories.map((category, index) => (
                      <Link
                        key={category._id}
                        to={`/category/${category._id}`}
                        className="group flex items-baseline justify-between gap-4 border-b
                          border-ink-line py-3 transition-colors hover:border-ink"
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="font-mono text-micro text-ink-faint">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="text-lg tracking-tight transition-transform duration-500
                            ease-smooth group-hover:translate-x-1">
                            {category.name}
                          </span>
                        </span>
                        {Number(category.count) > 0 ? (
                          <span className="font-mono text-micro text-ink-faint">
                            {category.count}
                          </span>
                        ) : null}
                      </Link>
                    ))
                  : Array.from({ length: 6 }).map((_, index) => (
                      <div key={index} className="skeleton my-3 h-6 w-full rounded-pill" />
                    ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
