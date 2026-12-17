import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronDown, Plus, Scale, Share2, Trash2, X } from "lucide-react";
import {
  categories,
  categoryPath,
  count,
  db,
  products,
  rooms,
  unique,
  type Product,
} from "./data";
import { Card, Crumbs, Dots, Empty, Popup, Sort, View, sorted } from "./ui";
import { line, notify, useShop } from "./store";
import { RoomCard } from "./Rooms";
export function Favorites() {
  const { fav, update, saved, add } = useShop(),
    [params] = useSearchParams(),
    [selected, select] = useState<string[]>([]),
    [shared, share] = useState("");
  const [cat, setCat] = useState(""),
    [sort, setSort] = useState(""),
    [list, setList] = useState(false);
  const isShared = params.has("ids"),
    ids = isShared
      ? unique(params.get("ids")!.split(",")).filter((id) =>
          Object.hasOwn(db, id),
        )
      : fav;
  const cats = unique(ids.map((id) => db[id].cat)),
    active = cats.includes(cat) ? cat : "";
  const ps = sorted(
    ids.map((id) => db[id]).filter((p) => !active || p.cat === active),
    sort,
  );
  const title = isShared ? "Подборка товаров" : "Избранное";
  const chosen = ps.filter((p) => selected.includes(p.id)),
    all = chosen.length === ps.length;
  return (
    <>
      <Crumbs name={title} />
      <AccountReturn />
      <div className="row">
        <h1>
          {title} <small>{count(ids.length)}</small>
        </h1>
        {!!ids.length && (
          <div className="toolsRow">
            <label>
              <input
                type="checkbox"
                checked={all}
                onChange={() => select(all ? [] : ps.map((p) => p.id))}
              />
              Выбрать все
            </label>
            <button
              className="outline"
              onClick={() =>
                share(
                  location.href.split("#")[0] +
                    "#/favorites?ids=" +
                    (chosen.length ? chosen : ps).map((p) => p.id).join(","),
                )
              }
            >
              <Share2 />
              Поделиться
            </button>
            {!isShared && (
              <button
                className="outline"
                onClick={() => {
                  update({
                    fav: chosen.length
                      ? fav.filter((id) => !selected.includes(id))
                      : [],
                  });
                  select([]);
                }}
              >
                <Trash2 />
                {chosen.length ? "Удалить выбранные" : "Очистить список"}
              </button>
            )}
          </div>
        )}
      </div>
      {shared && (
        <Popup title="Ссылка на подборку" close={() => share("")}>
          <input
            aria-label="Ссылка"
            value={shared}
            readOnly
            onFocus={(e) => e.target.select()}
          />
          <button
            className="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(shared);
                share("");
                notify("Ссылка скопирована");
              } catch {
                document
                  .querySelector<HTMLInputElement>("dialog input")
                  ?.select();
              }
            }}
          >
            Скопировать
          </button>
        </Popup>
      )}
      {ids.length ? (
        <>
          <div className="toolsRow second">
            <div className="chips">
              {["", ...cats].map((c) => (
                <button
                  className="outline"
                  key={c}
                  aria-pressed={c === active}
                  onClick={() => {
                    setCat(c);
                    select([]);
                  }}
                >
                  {categories.find(([k]) => k === c)?.[1] || "Все товары"} (
                  {ids.filter((id) => !c || db[id].cat === c).length})
                </button>
              ))}
            </div>
            <Sort value={sort} set={setSort} fav />
            <View list={list} set={setList} />
          </div>
          {chosen.length > 0 && (
            <button
              className="primary"
              disabled={!chosen.some((p) => p.stock)}
              onClick={() => {
                add(...chosen.filter((p) => p.stock).map((p) => line(p)));
                select([]);
              }}
            >
              В корзину доступные ({chosen.filter((p) => p.stock).length})
            </button>
          )}
          <div className={"grid thirds " + (list ? "list" : "")}>
            {ps.map((p) => (
              <Card key={p.id} id={p.id} mode="favorite">
                <input
                  aria-label={"Выбрать " + p.model}
                  type="checkbox"
                  checked={selected.includes(p.id)}
                  onChange={(e) =>
                    select(
                      e.target.checked
                        ? [...selected, p.id]
                        : selected.filter((id) => id !== p.id),
                    )
                  }
                />
              </Card>
            ))}
          </div>
        </>
      ) : (
        <Empty
          title={isShared ? "В подборке нет товаров" : "Нет избранных товаров"}
        />
      )}
      {!isShared && !!saved.length && (
        <section>
          <h2>Сохранённые интерьеры</h2>
          <div className="grid thirds">
            {rooms
              .filter((r) => saved.includes(r.id))
              .map((r) => (
                <RoomCard key={r.id} r={r} />
              ))}
          </div>
        </section>
      )}
    </>
  );
}
const rows: [string, (p: Product) => string][] = [
  ["Тип", (p) => p.type],
  ["Размеры (Ш × Г × В)", (p) => p.sizes],
  ["Спальное место", (p) => p.bed],
  ["Механизм", (p) => p.mechanism],
  ["Материал", (p) => p.material],
  ["Цвета", (p) => p.colors.join(", ")],
  ["Стиль", (p) => p.style],
  [
    "Ящик для белья",
    (p) => (p.cat === "sofas" ? (p.mechanism ? "Есть" : "Нет") : ""),
  ],
  [
    "Съёмные чехлы",
    (p) => (p.cat === "sofas" ? (p.id === "sorrento" ? "Есть" : "Нет") : ""),
  ],
  ["Гарантия", () => "24 месяца"],
  ["Наличие", (p) => (p.stock ? "Есть" : "Нет")],
];
export function Comparison() {
  const { compare, update, toggle } = useShop(),
    [diff, setDiff] = useState(false),
    [category, set] = useState(""),
    [show, open] = useState(false);
  const cats = unique(compare.map((id) => db[id].cat)),
    cat = cats.includes(category) ? category : cats[0];
  const ids = compare.filter((id) => db[id].cat === cat);
  const choices = products.filter((p) => p.cat === cat && !ids.includes(p.id));
  return (
    <>
      <Crumbs name="Сравнение товаров" />
      <AccountReturn />
      <div className="row">
        <h1>
          Сравнение товаров <small>{count(ids.length)}</small>
        </h1>
        {!!ids.length && (
          <div className="toolsRow">
            <label>
              Показывать только различия
              <input
                type="checkbox"
                role="switch"
                checked={diff}
                onChange={(e) => setDiff(e.target.checked)}
              />
            </label>
            <button className="outline" onClick={() => update({ compare: [] })}>
              <Trash2 />
              Очистить список
            </button>
            <button className="outline" onClick={() => open(true)}>
              <Plus />
              Добавить товар
            </button>
          </div>
        )}
      </div>
      {show && (
        <Popup title="Добавить к сравнению" close={() => open(false)}>
          {choices.map((p) => (
            <button
              className="outline"
              key={p.id}
              onClick={() => {
                toggle("compare", p.id);
                open(false);
              }}
            >
              {p.name}
              <Plus />
            </button>
          ))}
          <Link to={categoryPath(cat)} className="more">
            Перейти в категорию
          </Link>
        </Popup>
      )}
      {cats.length > 1 && (
        <div className="chips">
          {cats.map((c) => (
            <button
              className="outline"
              key={c}
              aria-pressed={cat === c}
              onClick={() => set(c)}
            >
              {categories.find(([k]) => k === c)?.[1]}
            </button>
          ))}
        </div>
      )}
      {!ids.length ? (
        <Empty title="Нет товаров для сравнения" />
      ) : (
        <div
          className="compareScroll"
          tabIndex={0}
          role="region"
          aria-label="Сравнение характеристик"
        >
          <div
            className="compareTable"
            style={{ "--n": ids.length } as React.CSSProperties}
          >
            <div className="compareLine">
              <div className="intro">
                <Scale />
                <p>Сравните характеристики и выберите подходящий вариант</p>
              </div>
              {ids.map((id) => (
                <Card mode="versus" key={id} id={id}>
                  <button
                    className="circle"
                    aria-label={"Убрать " + db[id].model}
                    onClick={() => toggle("compare", id)}
                  >
                    <X />
                  </button>
                </Card>
              ))}
            </div>
            {["Основные характеристики", "Дополнительно"].map((t, i) => {
              const visible = rows
                .slice(i ? 6 : 0, i ? undefined : 6)
                .filter(
                  ([, fn]) =>
                    ids.some((id) => fn(db[id])) &&
                    (!diff || unique(ids.map((id) => fn(db[id]))).length > 1),
                );
              return (
                <details key={t} open>
                  <summary>
                    <span>
                      {t}
                      <ChevronDown />
                    </span>
                  </summary>
                  {!visible.length && <p>Различий нет</p>}
                  {visible.map(([name, fn]) => (
                    <div key={name} className="compareLine">
                      <b>{name}</b>
                      {ids.map((id) => (
                        <div key={id}>
                          {name === "Цвета" ? (
                            <Dots colors={db[id].colors} />
                          ) : (
                            fn(db[id]) || "—"
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </details>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

function AccountReturn() {
  const user = useShop((s) => s.user);
  return user ? (
    <Link className="more accountReturn" to="/account">
      ← В личный кабинет
    </Link>
  ) : null;
}
