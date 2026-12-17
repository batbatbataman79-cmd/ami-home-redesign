import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Armchair,
  Baby,
  BedDouble,
  BedSingle,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  DoorClosed,
  Heart,
  Lamp,
  Mail,
  MapPin,
  Menu,
  Percent,
  Phone,
  Scale,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sofa,
  Store,
  Table2,
  Trees,
  Truck,
  User,
  X,
  Archive,
  ArrowRight,
} from "lucide-react";
import {
  categories,
  categoryPath,
  cities,
  img,
  itemPath,
  products,
  search,
  unique,
  money,
} from "./data";
import { sum, track, useShop } from "./store";
import { Popup } from "./ui";
const icons = [
  Sofa,
  BedDouble,
  BedSingle,
  DoorClosed,
  Archive,
  Table2,
  Armchair,
  Baby,
  Lamp,
  Armchair,
  BookOpen,
  Trees,
];
const service: [typeof Store, string, string][] = [
  [Store, "Магазины", "stores"],
  [Truck, "Доставка и оплата", "delivery"],
  [Percent, "Рассрочка", "installments"],
  [ShieldCheck, "Гарантия и возврат", "warranty"],
  [CircleHelp, "Покупателям", "faq"],
];
export function City() {
  const city = useShop((s) => s.city),
    [open, set] = useState(false);
  return (
    <>
      <button onClick={() => set(true)}>
        <MapPin />
        {city}
        <ChevronDown />
      </button>
      {open && (
        <Popup title="Выберите город" close={() => set(false)}>
          {cities.map((c) => (
            <button
              key={c}
              className="outline"
              aria-pressed={c === city}
              onClick={() => {
                useShop.setState({ city: c });
                set(false);
              }}
            >
              {c}
            </button>
          ))}
        </Popup>
      )}
    </>
  );
}
function Mega({ close }: { close: () => void }) {
  const [index, set] = useState(0),
    [deeper, go] = useState(false);
  const [cat, label] = categories[index],
    path = categoryPath(cat),
    ps = products.filter((p) => p.cat === cat);
  const choices = unique(ps.map((p) => p.type));
  const sections = [
    ["По типу", "type", choices],
    ["По стилю", "style", unique(ps.map((p) => p.style))],
    ["По материалу", "material", unique(ps.map((p) => p.material))],
    ["Ширина", "width", unique(ps.map((p) => String(p.w))).slice(0, 5)],
  ] as const;
  const pics =
    index === 0
      ? ["type0", "type1", "type2", "type3", "type4"].map((id) => "cut-" + id)
      : ps.slice(0, 5).map((p) => p.cover);
  return (
    <>
      <div className="shade" onClick={close} />
      <nav
        className={"mega wrap enter " + (deeper ? "deep" : "")}
        id="mega-menu"
        aria-label="Разделы каталога"
      >
        <aside>
          {categories.map(([id, n], i) => {
            const Icon = icons[i];
            return (
              <button
                key={id}
                aria-pressed={i === index}
                onMouseEnter={() => {
                  if (matchMedia("(hover:hover)").matches) set(i);
                }}
                onFocus={() => set(i)}
                onClick={() => {
                  set(i);
                  go(true);
                  requestAnimationFrame(() =>
                    document
                      .querySelector<HTMLAnchorElement>(".mega h2 a")
                      ?.focus({ preventScroll: true }),
                  );
                  if (matchMedia("(max-width:700px)").matches)
                    document.querySelector(".mega")?.scrollTo(0, 0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    e.preventDefault();
                    e.currentTarget.click();
                    return;
                  }
                  if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                    e.preventDefault();
                    const button =
                      e.key === "ArrowDown"
                        ? e.currentTarget.nextElementSibling
                        : e.currentTarget.previousElementSibling;
                    (button as HTMLElement)?.focus();
                  }
                }}
              >
                <Icon />
                {n}
                <ChevronRight />
              </button>
            );
          })}
          <Link to="/sale" className="red">
            <Percent />
            Акции и распродажа
          </Link>
          <Link to="/catalog">
            Весь каталог
            <ChevronRight />
          </Link>
          <div className="mobile">
            {service.map(([Icon, t, id]) => (
              <Link key={id} to={"/" + id}>
                <Icon />
                {t}
              </Link>
            ))}
            <Link to="/rooms">Готовые решения</Link>
          </div>
        </aside>
        <div className="megaBody">
          <button
            className="mobile"
            onClick={() => {
              go(false);
              requestAnimationFrame(() =>
                document
                  .querySelector<HTMLButtonElement>(
                    ".mega aside [aria-pressed=true]",
                  )
                  ?.focus(),
              );
            }}
          >
            <ChevronLeft />
            Все категории
          </button>
          <div className="megaTop">
            <section>
              <h2>
                <Link to={path}>
                  {label}
                  <ChevronRight />
                </Link>
              </h2>
              <div className="megaLinks">
                {sections.map(([title, key, items]) => (
                  <div key={key}>
                    <h3>{title}</h3>
                    {items.map((v) => (
                      <Link
                        key={v}
                        to={path + "?" + key + "=" + encodeURIComponent(v)}
                      >
                        {v}
                        {key === "width" ? " см" : ""}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </section>
            <Link
              to={path}
              className="megaAd"
              style={{
                backgroundImage:
                  "url(" +
                  img(
                    [
                      "set0",
                      "set1",
                      "room1",
                      "set4",
                      "room1",
                      "set2",
                      "set4",
                      "set3",
                      "room0",
                      "faq",
                      "set5",
                      "s5",
                    ][index],
                  ) +
                  ")",
              }}
            >
              <b className="badge yellow">Подборка</b>
              <strong>{index === 0 ? "Диваны для гостиной" : label}</strong>
              <span className="pill">
                Смотреть подборку
                <ChevronRight />
              </span>
            </Link>
          </div>
          <div className="megaPics">
            {pics.map((pic, i) => (
              <Link
                key={pic}
                to={
                  index === 0
                    ? i === 4
                      ? "/catalog/chairs"
                      : path + "?type=" + encodeURIComponent(choices[i])
                    : itemPath(ps[i].id)
                }
              >
                <img src={img(pic)} alt="" />
                {index === 0
                  ? [
                      "Прямые диваны",
                      "Угловые диваны",
                      "Модульные диваны",
                      "Диваны-кровати",
                      "Кресла и пуфы",
                    ][i]
                  : ps[i].model}
                <ChevronRight />
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}
function SearchBox({ close }: { close: () => void }) {
  const loc = useLocation(),
    nav = useNavigate();
  const [q, set] = useState(new URLSearchParams(loc.search).get("q") || ""),
    [open, show] = useState(false);
  const history = useShop((s) => s.history),
    popular = ["Диваны", "Бергамо", "Матрас", "Комод"];
  const results = q.trim() ? search(q).slice(0, 5) : [];
  function submit(v: string) {
    if (v.trim()) {
      useShop.setState({ history: unique([v.trim(), ...history]).slice(0, 6) });
      track("search", { results: search(v).length });
    }
    nav("/search?q=" + encodeURIComponent(v.trim()));
    show(false);
    set(v);
  }
  return (
    <form
      role="search"
      className="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          e.currentTarget
            .querySelector<HTMLAnchorElement>(".suggest a")
            ?.focus();
        }
      }}
      onSubmit={(e) => {
        e.preventDefault();
        submit(q);
      }}
    >
      <input
        aria-label="Поиск мебели"
        placeholder="Поиск мебели и товаров для дома"
        value={q}
        onFocus={() => {
          close();
          show(true);
        }}
        onClick={() => show(true)}
        onChange={(e) => {
          set(e.target.value);
          show(true);
        }}
      />
      {q && (
        <button
          type="button"
          aria-label="Очистить запрос"
          onClick={() => {
            set("");
            show(true);
          }}
        >
          <X />
        </button>
      )}
      <button aria-label="Найти">
        <Search />
      </button>
      {open && (
        <div className="suggest enter">
          {results.length ? (
            <>
              {results.map((p) => (
                <Link
                  key={p.id}
                  to={itemPath(p.id)}
                  onClick={() => {
                    useShop.setState({
                      history: unique([q, ...history]).slice(0, 6),
                    });
                    track("search", { results: search(q).length });
                  }}
                >
                  <img src={img(p.cover)} alt="" />
                  {p.name}
                  <b>{money(p.price)}</b>
                </Link>
              ))}
              <button className="more">
                Все результаты <ArrowRight />
              </button>
            </>
          ) : (
            <>
              {q && <b>Ничего не найдено</b>}
              {!!history.length && (
                <>
                  <div className="row">
                    <b>История поиска</b>
                    <button
                      type="button"
                      onClick={() => useShop.setState({ history: [] })}
                    >
                      Очистить
                    </button>
                  </div>
                  {history.map((v) => (
                    <button type="button" key={v} onClick={() => submit(v)}>
                      {v}
                    </button>
                  ))}
                </>
              )}
              <b>Популярные запросы</b>
              {popular.map((v) => (
                <button type="button" key={v} onClick={() => submit(v)}>
                  {v}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </form>
  );
}
export function Header() {
  const loc = useLocation(),
    home = loc.pathname === "/",
    [open, set] = useState(false),
    btn = useRef<HTMLButtonElement>(null);
  const { cart, compare, fav, user, saved } = useShop();
  useEffect(() => set(false), [loc]);
  useEffect(() => {
    if (!open) return;
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        set(false);
        btn.current?.focus();
      }
    }
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  const links: [typeof Scale, string, string, number][] = [
    [Scale, "Сравнение", "compare", compare.length],
    [Heart, "Избранное", "favorites", fav.length + saved.length],
    [User, user ? "Кабинет" : "Войти", user ? "account" : "login", 0],
    [ShoppingCart, "Корзина", "cart", sum(cart).qty],
  ];
  return (
    <header className={home ? "homeHeader" : ""}>
      <div className="top" onClick={() => set(false)}>
        <div className="wrap">
          <City />
          {service.map(([Icon, t, id]) => (
            <Link key={id} to={"/" + id}>
              {home && <Icon />}
              {t}
            </Link>
          ))}
          <span className="demo">Неофициальный концепт</span>
          <span className="phone">
            <Phone fill="currentColor" />
            7690 <b>А1 · МТС</b>
          </span>
          {!home && (
            <span className="mail">
              <Mail />
              sales@amihome.by
            </span>
          )}
        </div>
      </div>
      <div
        className="mainbar"
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
            set(false);
        }}
      >
        <div className="wrap">
          <Link
            onFocus={() => set(false)}
            className="brand"
            to="/"
            aria-label="AMI HOME — главная"
          >
            <img src={img("logo")} alt="AMI" />
          </Link>
          <button
            aria-label="Каталог"
            ref={btn}
            aria-controls={open ? "mega-menu" : undefined}
            onKeyDown={(e) => {
              if (
                e.key === "ArrowDown" ||
                (open && e.key === "Tab" && !e.shiftKey)
              ) {
                e.preventDefault();
                set(true);
                requestAnimationFrame(() =>
                  document
                    .querySelector<HTMLButtonElement>(
                      ".mega aside button[aria-pressed=true]",
                    )
                    ?.focus(),
                );
              }
            }}
            className="primary trigger"
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}Каталог
          </button>
          <SearchBox key={loc.key} close={() => set(false)} />
          <div className="tools" onFocus={() => set(false)}>
            {links.map(([Icon, t, id, n]) => (
              <NavLink key={id} to={"/" + id}>
                <Icon />
                {t}
                {n > 0 && <b>{n}</b>}
              </NavLink>
            ))}
          </div>
        </div>
        {open && <Mega close={() => set(false)} />}
      </div>
      {home && (
        <nav className="topCats">
          <div className="wrap">
            {categories.slice(0, 9).map(([id, t]) => (
              <Link key={id} to={categoryPath(id)}>
                {t}
              </Link>
            ))}
            <Link className="pill" to="/offers">
              Акции <Percent />
            </Link>
            <Link className="red" to="/sale">
              Распродажа
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
export function Footer() {
  const [sub, set] = useState(false);
  return (
    <footer>
      <div className="footTop">
        <div>
          <Link to="/">
            <img src={img("white")} alt="AMI HOME" />
          </Link>
          <p>
            Мебель и товары для дома
            <br />
            по всей Беларуси
          </p>
        </div>
        <div>
          <h3>Каталог</h3>
          {categories.slice(0, 6).map(([id, t]) => (
            <Link key={id} to={categoryPath(id)}>
              {t}
            </Link>
          ))}
        </div>
        <div>
          <h3>Покупателям</h3>
          {service.map(([, t, id]) => (
            <Link key={id} to={"/" + id}>
              {id === "faq" ? "Вопросы и ответы" : t}
            </Link>
          ))}
          <Link to="/compare">Сравнение</Link>
        </div>
        <div>
          <h3>О компании</h3>
          <Link to="/about">О нас</Link>
          <Link to="/rooms">Интерьеры</Link>
          <Link to="/offers">Акции</Link>
          <Link to="/stores">Контакты</Link>
          <Link to="/catalog">Весь каталог</Link>
        </div>
        <div>
          <h3>7690</h3>sales@amihome.by
          <City />
        </div>
        <div>
          <h3>Акции и новинки</h3>
          {sub ? (
            <p role="status">
              Демо-подписка оформлена. Письма не отправляются.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                set(true);
              }}
            >
              <input
                aria-label="Демонстрационная почта"
                type="email"
                placeholder="demo@example.com"
                autoComplete="off"
                required
              />
              <button aria-label="Подписаться" className="primary">
                <ArrowRight />
              </button>
            </form>
          )}
          <small>Только для примера. Введите вымышленную почту.</small>
        </div>
      </div>
      <div className="fine">
        © 2026 · AMI HOME · Неофициальный редизайн для портфолио. Все цены,
        контакты и условия демонстрационные. Заказы и оплата не принимаются.
        <Link to="/privacy">Конфиденциальность</Link>
      </div>
    </footer>
  );
}
