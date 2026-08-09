import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence } from "framer-motion";

import Nav from "./components/Nav";
import MobileMenu from "./components/MobileMenu";
import CartDrawer from "./components/CartDrawer";
import SearchOverlay from "./components/SearchOverlay";
import Footer from "./components/Footer";
import Cursor from "./components/Cursor";
import PrivateRoute from "./components/PrivateRoute";
import { PageLoader } from "./components/Spinner";
import { useLenis } from "./components/motion/lenisContext";
import { closeAll } from "./redux/slices/uiSlice";

import Home from "./pages/Home";

// Everything past the landing page loads on demand — a first-time visitor
// should not download the checkout flow and the PayPal SDK to read the hero.
const Shop = lazy(() => import("./pages/Shop"));
const Category = lazy(() => import("./pages/Category"));
const Product = lazy(() => import("./pages/Product"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Faq = lazy(() => import("./pages/Faq"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Order = lazy(() => import("./pages/Order"));
const PaymentCallback = lazy(() => import("./pages/PaymentCallback"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Routes that supply their own full-screen composition, so the shared chrome
// would only get in their way.
const BARE_ROUTES = ["/login", "/register"];

/**
 * Jump to the top behind the transition curtain, and close any overlay the
 * navigation came from. Lenis owns the scroll position, so `scrollTo` has to
 * go through it — window.scrollTo would be overwritten on the next frame.
 */
function RouteChrome() {
  const { pathname } = useLocation();
  const lenis = useLenis();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(closeAll());

    // Timed to land while the curtain covers the screen, so the jump is unseen.
    const id = setTimeout(() => {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: "instant" });
    }, 450);

    return () => clearTimeout(id);
  }, [pathname, lenis, dispatch]);

  return null;
}

export default function App() {
  const location = useLocation();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const isBare = BARE_ROUTES.includes(location.pathname);

  return (
    <>
      <Cursor />
      <RouteChrome />

      {!isBare ? (
        <>
          <Nav />
          <MobileMenu />
          <SearchOverlay />
          <CartDrawer />
        </>
      ) : null}

      <AnimatePresence mode="wait" initial={false}>
        <Suspense fallback={<PageLoader />}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/category/:id" element={<Category />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<Faq />} />

            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<PrivateRoute element={<Checkout />} />} />
            <Route path="/order/:orderId" element={<PrivateRoute element={<Order />} />} />
            <Route path="/payment/callback" element={<PaymentCallback />} />
            <Route path="/profile" element={<PrivateRoute element={<Profile />} />} />

            <Route path="/login" element={userInfo ? <Navigate to="/" replace /> : <Login />} />
            <Route
              path="/register"
              element={userInfo ? <Navigate to="/" replace /> : <Register />}
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AnimatePresence>

      {!isBare ? <Footer /> : null}
    </>
  );
}
