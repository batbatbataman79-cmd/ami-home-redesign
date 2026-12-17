import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  SlidersHorizontal,
  Sofa,
  BedDouble,
  CookingPot,
  Baby,
  Shirt,
  Laptop,
  Utensils,
} from "lucide-react";
import { db, img, money, palette, rooms, styles, unique } from "./data";
import { Card, Crumbs, Empty, Fav, Popup } from "./ui";
import { line, useShop } from "./store";
import { Missing } from "./Catalog";
type Room = (typeof rooms)[number];
function quantity(r: Room, id: string) {
  return r.quantities.get(id) ?? 1;
}
function total(r: Room) {
  return r.ids.reduce((s, id) => s + db[id].price * quantity(r, id), 0);
}
export function RoomCard({ r }: { r: Room }) {
  const Icon = [Sofa, BedDouble, CookingPot, Baby, Shirt, Laptop, Utensils][
    rooms.indexOf(r)
  ];
  return (
    <article className="roomCard">
      <Link to={"/rooms/" + r.id}>
        <img loading="lazy" src={img(r.photo)} alt="" />
        <span className="badge">
          <Icon />
          {r.room}
        </span>
        <div>
          <h3>{r.title}</h3>
          <small>{r.ids.map((id) => db[id].type).join(", ")}</small>
          <ArrowRight />
        </div>
      </Link>
      <Fav id={r.id} room />
    </article>
  );
}
export function Rooms() {
  const [params, set] = useSearchParams(),
    [open, show] = useState(false);
  function toggle(k: string, v: string) {
    const next = new URLSearchParams(params);
    if (next.has(k, v)) next.delete(k, v);
    else next.append(k, v);
    set(next, { replace: true });
  }
  const list = rooms
    .filter(
      (r) =>
        (!params.has("room") || params.has("room", r.id)) &&
        (!params.has("style") || params.has("style", r.style)) &&
        (!params.has("color") || r.colors.some((c) => params.has("color", c))),
    )
    .sort((a, b) =>
      params.has("sort")
        ? (total(a) - total(b)) * (params.get("sort") === "low" ? 1 : -1)
        : 0,
    );
  const filters = (
    <div className="filters">
      {["room", "style", "color"].map((k, i) => (
        <details key={k} open>
          <summary>
            {["Комната", "Стиль", "Цветовая гамма"][i]}
            <ChevronDown />
          </summary>
          <div className={i === 2 ? "swatches" : "checks"}>
            {(i === 0
              ? rooms.map((r) => r.id)
              : i === 1
                ? styles
                : unique(rooms.flatMap((r) => r.colors))
            ).map((v) =>
              i === 2 ? (
                <button
                  key={v}
                  title={v}
                  aria-label={v}
                  style={{ background: palette[v] }}
                  aria-pressed={params.has(k, v)}
                  onClick={() => toggle(k, v)}
                />
              ) : (
                <label key={v}>
                  <input
                    type="checkbox"
                    checked={params.has(k, v)}
                    onChange={() => toggle(k, v)}
                  />
                  {i ? v : rooms.find((r) => r.id === v)?.room}
                </label>
              ),
            )}
          </div>
        </details>
      ))}
      <button className="outline" onClick={() => set({})}>
        Сбросить фильтры
      </button>
    </div>
  );
  const title = "Готовые интерьерные решения";
  return (
    <>
      <Crumbs name={title} />
      <div className="two roomHead">
        <div>
          <h1>{title}</h1>
          <p>
            Подборки мебели, декора и аксессуаров в едином стиле.
            <br />
            Вдохновляйтесь и создавайте уютный дом вместе с AMI.
          </p>
        </div>
        <div className="banner warm">
          <img src={img("ideas")} alt="" />
          <h2>Идеи для вашего дома</h2>
          <p>
            Готовые комбинации мебели
            <br />
            для разных комнат и стилей
          </p>
          <button className="outline" onClick={() => show(true)}>
            Подобрать решение
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="sidebar">
        <aside>{filters}</aside>
        <section>
          <div className="row">
            <span>Найдено {list.length}</span>
            <button
              className="filterToggle"
              aria-label="Фильтры"
              onClick={() => show(true)}
            >
              <SlidersHorizontal />
            </button>
            <select
              aria-label="Сортировка"
              value={params.get("sort") || ""}
              onChange={(e) => {
                params.delete("sort");
                if (e.target.value) params.set("sort", e.target.value);
                set(params, { replace: true });
              }}
            >
              <option value="">Сначала популярные</option>
              <option value="low">Сначала дешевле</option>
              <option value="high">Сначала дороже</option>
            </select>
          </div>
          {open && (
            <Popup title="Подобрать решение" close={() => show(false)}>
              {filters}
              <button className="primary apply" onClick={() => show(false)}>
                Показать ({list.length})
              </button>
            </Popup>
          )}
          {list.length ? (
            <div className="grid thirds">
              {list.map((r) => (
                <RoomCard r={r} key={r.id} />
              ))}
            </div>
          ) : (
            <Empty title="Нет подходящих интерьеров">
              <button onClick={() => set({})}>Сбросить фильтры</button>
            </Empty>
          )}
        </section>
      </div>
    </>
  );
}
export function RoomDetail() {
  const roomId = useParams().id,
    r = rooms.find((x) => x.id === roomId);
  if (!r) return <Missing />;
  const items = r.ids.map((id) => db[id]).filter((p) => p.stock);
  return (
    <>
      <Crumbs name={r.title} trail={[["Готовые решения", "/rooms"]]} />
      <div className="two roomDetail">
        <img src={img(r.photo)} alt={r.room} />
        <div>
          <h1>{r.title}</h1>
          <p>{r.text}</p>
          <p>Стоимость всей подборки</p>
          <h2>{money(total(r))}</h2>
          <button
            className="primary"
            onClick={() =>
              useShop
                .getState()
                .add(
                  ...items.map((p) => ({ ...line(p), qty: quantity(r, p.id) })),
                )
            }
          >
            Добавить доступные (
            {items.reduce((n, p) => n + quantity(r, p.id), 0)}) за{" "}
            {money(items.reduce((s, p) => s + p.price * quantity(r, p.id), 0))}
          </button>
        </div>
      </div>
      <section>
        <h2>Товары в интерьере</h2>
        <div className="grid">
          {r.ids.map((id) => (
            <Card key={id} id={id}>
              {quantity(r, id) > 1 && (
                <span className="badge">В комплекте {quantity(r, id)} шт.</span>
              )}
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
