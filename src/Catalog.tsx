import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  categories,
  categoryPath,
  count,
  hits,
  db,
  palette,
  products,
  search,
  unique,
  type Product,
} from "./data";
import { Card, Crumbs, Empty, Popup, Sort, View, sorted } from "./ui";
import { Categories } from "./Home";
import { track } from "./store";
const names: Record<string, string> = {
  "/offers": "Акции и спецпредложения",
  "/hits": "Хиты продаж",
  "/sale": "Распродажа",
  "/new": "Новинки",
  "/catalog": "Каталог товаров",
  "/search": "Результаты поиска",
};
export function Missing() {
  return (
    <Empty title="404 · Страница не найдена">
      <Link className="more" to="/">
        На главную <ChevronRight />
      </Link>
    </Empty>
  );
}
export function Catalog() {
  const { cat } = useParams(),
    [params, set] = useSearchParams(),
    { pathname } = useLocation();
  const [mobile, show] = useState(false);
  const q = params.get("q") || "",
    label = categories.find(([k]) => k === cat)?.[1],
    title = label || names[pathname] || "Каталог товаров";
  const ps = (
    pathname === "/search"
      ? search(q)
      : pathname === "/hits"
        ? hits.map((id) => db[id])
        : products
  ).filter(
    (p) =>
      (!cat || p.cat === cat) &&
      (pathname === "/new"
        ? p.fresh
        : pathname === "/sale"
          ? p.old
          : pathname === "/offers"
            ? p.old || p.fresh
            : true),
  );
  type Facet = [string, string, (p: Product) => string[]];
  const facets: Facet[] = [
    [
      cat ? "type" : "category",
      cat ? "Тип мебели" : "Категория",
      (p) => [cat ? p.type : p.category],
    ],
    ["width", "Ширина, см", (p) => [String(p.w)]],
    ["height", "Высота, см", (p) => [String(p.h)]],
    ["depth", "Глубина, см", (p) => [String(p.d)]],
    ["bed", "Спальное место", (p) => [p.bed]],
    ["mechanism", "Тип механизма", (p) => [p.mechanism]],
    ["material", "Материал", (p) => p.fabrics],
    ["color", "Цвет", (p) => p.colors],
    ["style", "Стиль", (p) => [p.style]],
    ["stock", "Наличие", (p) => [p.stock ? "В наличии" : "Нет в наличии"]],
    ["deal", "Акции", (p) => [p.old ? "Со скидкой" : ""]],
  ];
  const priceMax = Math.max(...ps.map((p) => p.price + 440), 1),
    min = Number(params.get("min") || 0),
    max = Number(params.get("max") || priceMax);
  const sort = params.get("sort") || "",
    list = params.get("view") === "list";
  const result = sorted(
    ps.filter(
      (p) =>
        p.price >= min &&
        p.price <= max &&
        facets.every(
          ([k, , fn]) =>
            !params.has(k) || params.getAll(k).some((v) => fn(p).includes(v)),
        ),
    ),
    sort,
  );
  const active = [...params].filter(
    ([k]) => !["q", "sort", "view", "page"].includes(k),
  );
  const page = Math.max(1, Math.floor(Number(params.get("page")) || 1));
  const shown = 8 + (page - 1) * 10;
  function update(k: string, v: string, multi = false) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (multi && next.has(k, v)) next.delete(k, v);
    else if (multi) next.append(k, v);
    else if (v) next.set(k, v);
    else next.delete(k);
    set(next, { replace: true });
    track("apply_filter", { key: k });
  }
  function reset() {
    set(q ? { q } : {}, { replace: true });
  }
  useEffect(
    () =>
      track("view_item_list", { count: result.length, category: cat || "all" }),
    [cat, result.length],
  );
  if (cat && !label) return <Missing />;
  const filters = (
    <div className="filters">
      {facets.map(([k, t, fn], i) => {
        const vals = unique(ps.flatMap(fn).filter(Boolean));
        if (["height", "width", "depth"].includes(k))
          vals.sort((a, b) => +a - +b);
        if (!vals.length && i) return null;
        return (
          <div key={k}>
            <details open={i === 0 || k === "color" || params.has(k)}>
              <summary>
                {t}
                <ChevronDown />
              </summary>
              <div className={k === "color" ? "swatches" : "checks"}>
                {vals.map((v) =>
                  k === "color" ? (
                    <button
                      key={v}
                      title={v}
                      aria-label={v}
                      style={{ background: palette[v] }}
                      aria-pressed={params.has(k, v)}
                      onClick={() => update(k, v, true)}
                    />
                  ) : (
                    <label key={v}>
                      <input
                        type="checkbox"
                        checked={params.has(k, v)}
                        onChange={() => update(k, v, true)}
                      />
                      {v}{" "}
                      <small>
                        ({ps.filter((p) => fn(p).includes(v)).length})
                      </small>
                    </label>
                  ),
                )}
              </div>
            </details>
            {i === 0 && (
              <details open>
                <summary>
                  Цена, BYN
                  <ChevronDown />
                </summary>
                <div className="inline">
                  <input
                    aria-label="Минимальная цена"
                    type="number"
                    min="0"
                    placeholder="от 0"
                    value={params.get("min") || ""}
                    onChange={(e) => update("min", e.target.value)}
                  />
                  <input
                    aria-label="Максимальная цена"
                    type="number"
                    min="0"
                    placeholder={"до " + priceMax}
                    value={params.get("max") || ""}
                    onChange={(e) => update("max", e.target.value)}
                  />
                </div>
                <input
                  aria-label="До какой цены"
                  type="range"
                  min="0"
                  max={priceMax}
                  value={max}
                  onChange={(e) => update("max", e.target.value)}
                />
              </details>
            )}
          </div>
        );
      })}
      <button className="outline" onClick={reset}>
        <RotateCcw />
        Сбросить фильтры
      </button>
    </div>
  );
  return (
    <>
      <Crumbs name={title} trail={cat ? [["Каталог", "/catalog"]] : []} />
      <div className="sidebar">
        <aside>{filters}</aside>
        <div>
          <div className="row">
            <h1>
              {title}
              {q && " «" + q + "»"}
            </h1>
            <span aria-live="polite">Найдено {count(result.length)}</span>
          </div>
          {pathname === "/offers" && (
            <Link className="banner warm promoLink" to="/sale">
              <img src="./img/green.webp" alt="" />
              <h2>Зимняя распродажа</h2>Смотреть товары со скидкой{" "}
              <ChevronRight />
            </Link>
          )}
          {pathname.startsWith("/catalog") && <Categories active={cat} />}
          <div className="toolbar">
            <button className="outline filterToggle" onClick={() => show(true)}>
              <SlidersHorizontal />
              Фильтры
            </button>
            <View list={list} set={(b) => update("view", b ? "list" : "")} />
            <Sort value={sort} set={(v) => update("sort", v)} />
          </div>
          {mobile && (
            <Popup title="Фильтры" close={() => show(false)}>
              {filters}
              <button className="primary apply" onClick={() => show(false)}>
                Показать {count(result.length)}
              </button>
            </Popup>
          )}
          {!!active.length && (
            <div className="chips">
              {active.map(([k, v]) => (
                <button
                  key={k + v}
                  className="outline"
                  onClick={() => update(k, v, true)}
                >
                  {
                    (
                      {
                        min: "От ",
                        max: "До ",
                        height: "Высота ",
                        depth: "Глубина ",
                        width: "Ширина ",
                      } as Record<string, string>
                    )[k]
                  }
                  {v}
                  <X />
                </button>
              ))}
              <button className="more" onClick={reset}>
                Сбросить всё
              </button>
            </div>
          )}
          {result.length ? (
            <>
              <h2 className="sr">Товары</h2>
              <div className={"grid enter " + (list ? "list" : "")}>
                {result.slice(0, shown).map((p) => (
                  <Card key={p.id} id={p.id} />
                ))}
              </div>
              {result.length > shown && (
                <button
                  className="outline loadMore"
                  onClick={() => {
                    update("page", String(page + 1));
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLAnchorElement>(
                          ".grid .product:nth-child(" +
                            (shown + 1) +
                            ") .photo a",
                        )
                        ?.focus({ preventScroll: true }),
                    );
                  }}
                >
                  Показать ещё {count(Math.min(10, result.length - shown))}
                </button>
              )}
            </>
          ) : (
            <Empty
              title={
                ps.length ? "По этим фильтрам товаров нет" : "Ничего не найдено"
              }
            >
              {active.length > 0 && (
                <button className="outline" onClick={reset}>
                  Сбросить фильтры
                </button>
              )}
              Попробуйте другие категории
              <div className="inline">
                {categories.slice(0, 3).map(([id, t]) => (
                  <Link className="more" key={id} to={categoryPath(id)}>
                    {t}
                  </Link>
                ))}
              </div>
            </Empty>
          )}
        </div>
      </div>
    </>
  );
}
