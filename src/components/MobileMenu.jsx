import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";

import { BRAND, NAV_LINKS } from "../data/site";
import { closeMenu } from "../redux/slices/uiSlice";
import { useGetMainCategoriesWithCountsQuery } from "../redux/queries/productApi";

const EASE = [0.76, 0, 0.24, 1];

const panel = {
  hidden: { clipPath: "inset(0 0 100% 0)" },
  visible: {
    clipPath: "inset(0 0 0% 0)",
    transition: { duration: 0.7, ease: EASE, staggerChildren: 0.05, delayChildren: 0.18 },
  },
  exit: { clipPath: "inset(0 0 100% 0)", transition: { duration: 0.5, ease: EASE } },
};

const row = {
  hidden: { y: "110%" },
  visible: { y: "0%", transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export default function MobileMenu() {
  const dispatch = useDispatch();
  const open = useSelector((state) => state.ui.menuOpen);
  const userInfo = useSelector((state) => state.auth.userInfo);
  const { data: categories } = useGetMainCategoriesWithCountsQuery();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && dispatch(closeMenu());
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dispatch]);

  const close = () => dispatch(closeMenu());
  const mainCategories = Array.isArray(categories) ? categories.slice(0, 6) : [];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          variants={panel}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-40 flex flex-col bg-paper pt-[var(--nav-h)] lg:hidden"
        >
          <div className="shell flex flex-1 flex-col justify-between overflow-y-auto py-10">
            <nav className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <span key={link.to} className="clip-line overflow-hidden">
                  <motion.span variants={row} className="block">
                    <Link
                      to={link.to}
                      onClick={close}
                      className="block py-2 text-[clamp(2.5rem,13vw,4.5rem)] font-medium
                        leading-[1.05] tracking-tight"
                    >
                      {link.label}
                    </Link>
                  </motion.span>
                </span>
              ))}
            </nav>

            <div className="pt-12">
              {mainCategories.length > 0 ? (
                <>
                  <p className="eyebrow">Collections</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {mainCategories.map((category) => (
                      <Link
                        key={category._id}
                        to={`/category/${category._id}`}
                        onClick={close}
                        className="rounded-pill border border-ink-line px-4 py-2 text-sm text-ink-muted"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </>
              ) : null}

              <div className="mt-10 flex items-center justify-between border-t border-ink-line pt-6">
                <Link
                  to={userInfo ? "/profile" : "/login"}
                  onClick={close}
                  className="link-wipe text-sm"
                >
                  {userInfo ? "Your account" : "Sign in"}
                </Link>
                <span className="font-mono text-micro uppercase text-ink-faint">{BRAND.since}</span>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
