import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  ChevronLeft,
  Heart,
  Scale,
  ShoppingCart,
  Star,
  Check,
  X,
  Truck,
  Store,
  BadgePercent,
  ShieldCheck,
  RefreshCw,
  LayoutGrid,
  List,
} from "lucide-react";
import { useAnimate } from "motion/react-mini";
import { db, img, itemPath, money, palette, type Product } from "./data";
import {
  line,
  toast,
  track,
  useShop,
  unit,
  available,
  type Line,
} from "./store";
export function Popup({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogBody">
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Закрыть" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Notifications() {
  const { msg, to } = toast();
  const [ref, animate] = useAnimate();
  useEffect(() => {
    if (!msg || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const controls = animate(
      ref.current,
      { opacity: [0, 1], transform: ["translateY(8px)", "translateY(0px)"] },
      { duration: 0.18 },
    );
    return () => controls.stop();
  }, [msg, animate, ref]);
  return (
    <div role="status" className="notice" ref={ref}>
      {msg && (
        <div key={msg}>
          {msg}{" "}
          {to && (
            <Link to={to} onClick={() => toast.setState({ msg: "" })}>
              Перейти
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
export function Crumbs({
  name,
  trail = [],
}: {
  name: string;
  trail?: string[][];
}) {
  return (
    <nav className="crumbs" aria-label="Хлебные крошки">
      <Link to="/">Главная</Link>
      {trail.map(([label, to]) => (
        <span key={to}>
          <ChevronRight />
          {to ? <Link to={to}>{label}</Link> : label}
        </span>
      ))}
      <ChevronRight />
      <b>{name}</b>
    </nav>
  );
}
export function More({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="more" to={to}>
      {children}
      <ChevronRight />
    </Link>
  );
}
export function Empty({
  title = "Здесь пока пусто",
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <section className="empty">
      <h2>{title}</h2>
      {children}
      <Link className="primary" to="/catalog">
        Перейти в каталог
      </Link>
    </section>
  );
}
export function Fav({ id, room = false }: { id: string; room?: boolean }) {
  const key = room ? "saved" : "fav",
    has = useShop((s) => s[key].includes(id)),
    toggle = useShop((s) => s.toggle);
  return (
    <button
      className="circle fav"
      aria-label={has ? "Удалить из избранного" : "В избранное"}
      aria-pressed={has}
      onClick={() => toggle(key, id)}
    >
      <Heart fill={has ? "currentColor" : "none"} />
    </button>
  );
}
export function Compare({ id, full = false }: { id: string; full?: boolean }) {
  const has = useShop((s) => s.compare.includes(id)),
    toggle = useShop((s) => s.toggle);
  return (
    <button
      className={full ? "outline" : "circle compare"}
      aria-label={
        has
          ? full
            ? "В сравнении. Убрать из сравнения"
            : "Убрать из сравнения"
          : "Сравнить"
      }
      aria-pressed={has}
      onClick={() => toggle("compare", id)}
    >
      <Scale />
      {full && (has ? "В сравнении" : "Сравнить")}
    </button>
  );
}
export function Price({ p, value = p.price }: { p: Product; value?: number }) {
  return (
    <div className="price">
      <strong className={p.old ? "red" : ""}>{money(value)}</strong>
      {!!p.old && <s>{money(p.old + value - p.price)}</s>}
    </div>
  );
}
export function Add({ l, full = false }: { l: Line; full?: boolean }) {
  const add = useShop((s) => s.add);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (added) {
      const t = setTimeout(() => setAdded(false), 1400);
      return () => clearTimeout(t);
    }
  }, [added]);
  return (
    <button
      className={"primary buy " + (full ? "full" : "")}
      disabled={!available(l)}
      aria-label={
        (added
          ? "Добавлено — "
          : available(l)
            ? "В корзину — "
            : "Нет в наличии — ") +
        db[l.id].name +
        " " +
        money(unit(l))
      }
      onClick={() => {
        add(l);
        setAdded(true);
      }}
    >
      {added ? <Check /> : <ShoppingCart />}
      {full &&
        (added ? "Добавлено" : available(l) ? "В корзину" : "Нет в наличии")}
    </button>
  );
}
export function Badge({ p }: { p: Product }) {
  return p.hit || p.old || p.fresh ? (
    <span className={"badge " + (p.fresh && !p.old ? "yellow" : "")}>
      {p.old && p.id !== "bergamo"
        ? "−" + Math.round(100 - (p.price * 100) / p.old) + "%"
        : p.hit
          ? "Хит продаж"
          : "Новинка"}
    </span>
  ) : null;
}
export function Rating({ p }: { p: Product }) {
  return (
    <span className="rating">
      <Star size={16} fill="#ffb400" stroke="#ffb400" /> {p.rating.toFixed(1)} (
      {p.reviews})
    </span>
  );
}
export function Dots({ colors }: { colors: string[] }) {
  return (
    <span className="dots" title={colors.join(", ")}>
      {colors.slice(0, 3).map((c) => (
        <i title={c} key={c} style={{ background: palette[c] }} />
      ))}
      {colors.length > 3 && "+" + (colors.length - 3)}
    </span>
  );
}
export function Card({
  id,
  mode = "",
  children,
}: {
  id: string;
  mode?: string;
  children?: ReactNode;
}) {
  const p = db[id],
    to = itemPath(id),
    compact = mode === "compact",
    compare = mode === "versus";
  const photo = compare
    ? (
        { bergamo: "bplain", sorrento: "splain", verona: "vplain" } as Record<
          string,
          string
        >
      )[id]
    : undefined;
  return (
    <article className={"product " + mode} data-product={id}>
      <div
        className={
          "photo " +
          (p.images.length === 1 &&
          ![
            "napoli",
            "rimini",
            "milano",
            "flora",
            "lazio",
            "milan",
            "livorno",
            "riminic",
            "lorenzo",
            "nicoletti",
          ].includes(id)
            ? "object"
            : "")
        }
      >
        <Link to={to} onClick={() => track("select_item", { id })}>
          <img
            loading="lazy"
            decoding="async"
            fetchPriority={compact ? "low" : "auto"}
            src={img(photo || p.images[0])}
            alt={p.name}
          />
        </Link>
        <div className="labels">
          {children}
          <Badge p={p} />
        </div>
        <div className="actions">
          <Fav id={id} />
          {!compare && <Compare id={id} />}
        </div>
      </div>
      <div className="pbody">
        {!compact && !compare && <Dots colors={p.colors} />}
        <h3>
          <Link to={to} onClick={() => track("select_item", { id })}>
            {p.name}
          </Link>
        </h3>
        {!compare && (
          <small>
            {p.bed && compact ? "Спальное место " + p.bed : p.sizes}
          </small>
        )}
        {!compact && !compare && <Rating p={p} />}
        {!p.stock && <small className="red">Нет в наличии</small>}
        <div className="pprice">
          <Price p={p} />
          <Add l={line(p)} full={compare || mode === "favorite"} />
        </div>
      </div>
    </article>
  );
}
export function Shelf({
  title,
  ids,
  link,
}: {
  title: string;
  ids: string[];
  link?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  if (!ids.length) return null;
  function step(dir: number) {
    const el = ref.current!;
    const edge = el.scrollWidth - el.clientWidth;
    el.scrollTo({
      left:
        dir < 0 && el.scrollLeft < 2
          ? edge
          : dir > 0 && el.scrollLeft > edge - 2
            ? 0
            : el.scrollLeft + dir * (el.firstElementChild!.clientWidth + 16),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="shelf">
      <div className="row">
        <h2>{title}</h2>
        {link ? (
          <More to={link}>Смотреть все</More>
        ) : (
          <div className="inline">
            <button
              className="circle outline"
              aria-label="Назад"
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="circle outline"
              aria-label="Вперёд"
              onClick={() => step(1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div className="strip" ref={ref}>
        {ids.map((id) => (
          <Card key={id} id={id} mode="compact" />
        ))}
      </div>
    </section>
  );
}
export function Benefits({ mode = "" }: { mode?: string }) {
  const items: [typeof Truck, string, string, string][] = [
    [Truck, "Доставка", "по всей Беларуси", "delivery"],
    [BadgePercent, "Рассрочка", "удобная оплата", "installments"],
    [Store, "Самовывоз", "из магазинов и пунктов выдачи", "stores?type=pickup"],
    [ShieldCheck, "Гарантия", "на товары", "warranty"],
  ];
  if (mode === "cart") {
    items.splice(1, 1);
    items.push([RefreshCw, "Возврат и обмен", "порядок обращения", "warranty"]);
  }
  return (
    <div className={"benefits " + mode}>
      {items.map(([Icon, t, d, to]) => (
        <Link key={t} to={"/" + to}>
          <Icon />
          <span>
            <b>{t}</b>
            {d}
          </span>
        </Link>
      ))}
    </div>
  );
}
export function View({
  list,
  set,
}: {
  list: boolean;
  set: (b: boolean) => void;
}) {
  return (
    <div className="views">
      {[LayoutGrid, List].map((Icon, i) => (
        <button
          key={i}
          aria-label={i ? "Список" : "Сетка"}
          aria-pressed={list === !!i}
          onClick={() => set(!!i)}
        >
          <Icon />
        </button>
      ))}
    </div>
  );
}
export function sorted(ps: Product[], by: string) {
  return [...ps].sort((a, b) =>
    by === "low"
      ? a.price - b.price
      : by === "high"
        ? b.price - a.price
        : by === "rating"
          ? b.rating - a.rating
          : 0,
  );
}
export function Sort({
  value,
  set,
  fav = false,
}: {
  value: string;
  set: (v: string) => void;
  fav?: boolean;
}) {
  return (
    <select
      aria-label="Сортировка"
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      <option value="">{fav ? "По дате добавления" : "По популярности"}</option>
      <option value="low">Сначала дешевле</option>
      <option value="high">Сначала дороже</option>
      <option value="rating">По рейтингу</option>
    </select>
  );
}
