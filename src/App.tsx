import { lazy, Suspense, useLayoutEffect } from "react";
import {
  HashRouter,
  Routes,
  Route,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { ProductPage } from "./Product";
import "@fontsource-variable/manrope";
import { Header, Footer } from "./Header";
import { Home } from "./Home";
import { Catalog, Missing } from "./Catalog";
import { Notifications } from "./ui";

const Comparison = lazy(() =>
  import("./Lists").then((m) => ({ default: m.Comparison })),
);
const Favorites = lazy(() =>
  import("./Lists").then((m) => ({ default: m.Favorites })),
);
const Rooms = lazy(() => import("./Rooms").then((m) => ({ default: m.Rooms })));
const RoomDetail = lazy(() =>
  import("./Rooms").then((m) => ({ default: m.RoomDetail })),
);
const Cart = lazy(() => import("./Cart").then((m) => ({ default: m.Cart })));
const Checkout = lazy(() =>
  import("./Cart").then((m) => ({ default: m.Checkout })),
);
const Success = lazy(() =>
  import("./Cart").then((m) => ({ default: m.Success })),
);
const Account = lazy(() =>
  import("./Account").then((m) => ({ default: m.Account })),
);
const Login = lazy(() =>
  import("./Account").then((m) => ({ default: m.Login })),
);
const Info = lazy(() => import("./Info").then((m) => ({ default: m.Info })));
const positions = new Map<string, number>();
function Shop() {
  const loc = useLocation(),
    nav = useNavigationType();
  useLayoutEffect(() => {
    const main = document.querySelector("main")!;
    function metadata() {
      const h =
        main.querySelector("h1,h2")?.textContent || "Мебель и товары для дома";
      const title = h + " | AMI HOME · Концепт";
      document.title = title;
      document
        .querySelector('meta[property="og:title"]')
        ?.setAttribute("content", title);
      for (const tag of document.querySelectorAll(
        'meta[name="description"],meta[property="og:description"]',
      ))
        tag.setAttribute(
          "content",
          h +
            ". Неофициальный демонстрационный магазин AMI HOME для портфолио. Покупки не отправляются.",
        );
    }
    metadata();
    const obs = new MutationObserver(metadata);
    obs.observe(main, { childList: true, subtree: true });
    const key = loc.key;
    if (nav !== "REPLACE" || !loc.search)
      window.scrollTo(0, nav === "POP" ? positions.get(key) || 0 : 0);
    const capture = () => positions.set(key, window.scrollY);
    window.addEventListener("scroll", capture);
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", capture);
    };
  }, [loc, nav]);
  return (
    <>
      <Header />
      <main className="wrap">
        <Suspense
          fallback={
            <div role="status" className="loading">
              Загрузка…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            {[
              "/catalog/:cat?",
              "/search",
              "/offers",
              "/new",
              "/sale",
              "/hits",
            ].map((path) => (
              <Route
                key={path}
                path={path}
                element={<Catalog key={loc.pathname} />}
              />
            ))}
            <Route
              path="/product/:id"
              element={<ProductPage key={loc.pathname} />}
            />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/compare" element={<Comparison />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success/:number" element={<Success />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Login register />} />
            <Route
              path="/account/:section?"
              element={<Account key={loc.pathname} />}
            />
            <Route
              path="/account/orders/:number"
              element={<Account key={loc.pathname} />}
            />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/rooms/:id" element={<RoomDetail />} />
            <Route path="/:page" element={<Info />} />
            <Route path="*" element={<Missing />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Notifications />
    </>
  );
}
export function App() {
  return (
    <HashRouter>
      <Shop />
    </HashRouter>
  );
}
