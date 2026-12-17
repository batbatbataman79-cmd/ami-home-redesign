import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ChevronDown,
  Expand,
  ImagePlus,
  ChevronRight,
  BedDouble,
  Box,
  Feather,
} from "lucide-react";
import { db, img, categoryPath, palette, money, payment } from "./data";
import { useShop, available, line, unit, track } from "./store";
import {
  Add,
  Badge,
  Benefits,
  Compare,
  Crumbs,
  Fav,
  Popup,
  Price,
  Rating,
  Shelf,
} from "./ui";
import { RoomPreview } from "./RoomPreview";
import { Missing } from "./Catalog";
export const colorImages: Record<string, string> = {
  Серый: "color0",
  Графит: "color1",
  Оливковый: "color2",
  Синий: "color3",
};
export const related = ["pillow", "throw", "lamp", "rug", "lorenzo", "b15"];
export function ProductPage() {
  const id = useParams().id!,
    p = Object.hasOwn(db, id) ? db[id] : undefined,
    nav = useNavigate();
  const [color, setColor] = useState(p?.color),
    [fabric, setFabric] = useState(p?.material),
    [option, setOption] = useState(p?.options[0]),
    [more, setMore] = useState(false),
    [pic, setPic] = useState(0),
    [preview, setPreview] = useState(false),
    [zoom, setZoom] = useState(false),
    [tab, setTab] = useState(0);
  const recent = useShop((s) => s.recent);
  useEffect(() => {
    if (!p) return;
    track("view_item", { id });
    useShop.setState((s) => ({
      recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 9),
    }));
  }, [p, id]);
  if (!p) return <Missing />;
  const l = line(p, color, fabric, option),
    price = unit(l),
    variant = id === "bergamo" && colorImages[color ?? p.color];
  const photos = variant
    ? [variant]
    : id === "bergamo"
      ? ["bergamo", "balt", "detail", "arm", "open", "bplain"]
      : p.images.length === 1
        ? [
            p.cover,
            ...([
              "milan",
              "livorno",
              "riminic",
              "lorenzo",
              "nicoletti",
              "lazio",
            ].includes(id)
              ? p.images
              : []),
          ]
        : p.images;
  const src = img(photos[pic] || photos[0]);
  const specs = [
    ["Ширина", p.w + " см"],
    ["Глубина", p.d + " см"],
    ["Высота", p.h + " см"],
    ["Спальное место", p.bed],
    ["Механизм", p.mechanism],
    ["Материал", fabric],
    ["Цвет", color],
    ["Комплектация", option],
  ].filter((x) => x[1]);
  function specTable(n: number) {
    return (
      <dl>
        {specs.slice(0, n).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <>
      <Crumbs
        name={p.name}
        trail={[
          ["Каталог", "/catalog"],
          [p.category, categoryPath(p.cat)],
        ]}
      />
      <div className="pdp">
        <div>
          <div className="gallery">
            {photos.length > 1 && (
              <div className="thumbs">
                {photos.map((v, i) => (
                  <button
                    key={v}
                    aria-label={"Фото " + (i + 1)}
                    aria-pressed={i === pic}
                    onClick={() => setPic(i)}
                  >
                    <img src={img(v)} alt="" />
                  </button>
                ))}
              </div>
            )}
            <div
              className={
                "mainPhoto " + (id === "bergamo" && !pic ? "bergamo" : "")
              }
            >
              <button
                className="zoom"
                aria-label="Увеличить фото"
                onClick={() => setZoom(true)}
              >
                <img key={src} fetchPriority="high" src={src} alt={p.name} />
                <Expand />
              </button>
              <Badge p={p} />
              {p.hit && !!p.old && (
                <span className="discount">
                  −{Math.round(100 - (100 * p.price) / p.old)}%
                </span>
              )}
              <Fav id={id} />
            </div>
          </div>
          {id === "bergamo" && (
            <button
              className="outline tryRoom"
              onClick={() => setPreview(true)}
            >
              <ImagePlus />
              Примерить в своей комнате
            </button>
          )}
          {preview && (
            <Popup
              title="Бергамо в вашей комнате"
              close={() => setPreview(false)}
            >
              <RoomPreview
                color={color ?? p.color}
                variants={colorImages}
                choose={(c) => {
                  setPic(0);
                  setColor(c);
                }}
              />
            </Popup>
          )}
          {color !== p.color && !variant && (
            <small>
              На фото цвет «{p.color}». Выбранный оттенок показан на образце.
            </small>
          )}
        </div>
        {zoom && (
          <Popup title={p.name} close={() => setZoom(false)}>
            <img className="large" src={src} alt={p.name} />
            {photos.length > 1 && (
              <button
                className="outline"
                onClick={() => setPic((pic + 1) % photos.length)}
              >
                Следующее фото
                <ChevronRight />
              </button>
            )}
          </Popup>
        )}
        <div className="details">
          <div className="specs">
            <div>
              <h1>{p.name}</h1>
              <div className="inline">
                <small>Арт. {p.sku}</small>
                <button
                  onClick={() => {
                    setTab(3);
                    document.querySelector(".tabs")?.scrollIntoView();
                  }}
                >
                  <Rating p={p} />
                </button>
                <small>{available(l) ? "В наличии" : "Нет в наличии"}</small>
              </div>
              <Price p={p} value={price} />
              <Link to="/installments">
                от <b>{money(Math.ceil(price / 8))}/мес.</b> в рассрочку
              </Link>
              <hr />
              <b>Цвет</b> · {color}
              <div className="swatches">
                {p.colors.slice(0, more ? undefined : 6).map((c) => (
                  <button
                    key={c}
                    aria-label={c}
                    title={c}
                    aria-pressed={c === color}
                    onClick={() => {
                      setColor(c);
                      setPic(0);
                    }}
                    style={{ background: palette[c] }}
                  />
                ))}
                {!more && p.colors.length > 6 && (
                  <button className="moreColors" onClick={() => setMore(true)}>
                    Ещё {p.colors.length - 6}
                    <ChevronDown />
                  </button>
                )}
              </div>
              <b>{p.fabrics.length > 1 ? "Обивка" : "Материал"}</b> · {fabric}
              {p.fabrics.length > 1 && (
                <div className="chips">
                  {p.fabrics.map((f) => (
                    <button
                      className="outline"
                      key={f}
                      onClick={() => setFabric(f)}
                      aria-pressed={fabric === f}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
              {p.options.length > 1 && (
                <label className="config">
                  Комплектация
                  <select
                    value={option}
                    onChange={(e) => setOption(e.target.value)}
                  >
                    {p.options.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <Benefits mode="vertical" />
          </div>
          <div className="buyRow">
            <Add l={l} full />
            <button
              className="outline"
              disabled={!available(l)}
              onClick={() => {
                useShop.getState().add(l);
                nav("/checkout", { state: { pay: payment[2] } });
              }}
            >
              Купить в рассрочку
            </button>
            <Compare full id={id} />
          </div>
        </div>
      </div>
      <details className="productServices">
        <summary>
          Доставка, оплата и гарантия <ChevronDown />
        </summary>
        <Benefits mode="vertical" />
      </details>
      <nav className="tabs">
        {[
          "Описание",
          "Характеристики",
          "Размеры",
          "Отзывы (" + p.reviews + ")",
          "Вопросы и ответы",
        ].map((t, i) => (
          <button key={t} aria-pressed={i === tab} onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </nav>
      <section className="tabBody enter" key={tab}>
        {tab === 0 ? (
          <>
            <div>
              <h2>О товаре</h2>
              <p>{p.description}</p>
              {id === "nicoletti" && (
                <p>
                  Независимый пружинный блок поддерживает тело во время сна.
                </p>
              )}
              {id === "bergamo" && (
                <div className="features">
                  <span>
                    <BedDouble />
                    Еврокнижка
                  </span>
                  <span>
                    <Box />
                    Ящик для белья
                  </span>
                  <span>
                    <Feather />
                    Мягкая посадка
                  </span>
                </div>
              )}
            </div>
            <img
              src={img(id === "bergamo" ? "size" : photos[0])}
              alt={p.sizes}
            />
            <div>
              <h3>Размеры и параметры</h3>
              {specTable(5)}
              <button className="more" onClick={() => setTab(1)}>
                Все характеристики
                <ChevronRight />
              </button>
            </div>
          </>
        ) : tab < 3 ? (
          <>
            <div>
              <h2>{tab === 1 ? "Характеристики" : "Размеры"}</h2>
              {specTable(tab === 1 ? 10 : 3)}
            </div>
            {id === "bergamo" && <img src={img("size")} alt={p.sizes} />}
          </>
        ) : tab === 3 ? (
          <div>
            <h2>Отзывы покупателей</h2>
            <Rating p={p} />
            <p>
              Анна · «Цвет хорошо сочетается с деревом. Размеры совпали с
              описанием».
            </p>
            <small>Показан пример отзыва. Оценки демонстрационные.</small>
          </div>
        ) : (
          <div>
            <h2>Вопросы и ответы</h2>
            <p>Можно ли забрать самостоятельно?</p>
            <Link className="more" to="/stores?type=pickup">
              Выбрать пункт выдачи
            </Link>
            <p>Какой размер у модели?</p>
            {p.sizes}
          </div>
        )}
      </section>
      <Shelf
        title="Вам может понравиться"
        ids={p.related.slice(0, 8)}
        link={categoryPath(p.cat)}
      />
      <Shelf title="С этим покупают" ids={related.filter((x) => x !== id)} />
      <Shelf
        title="Недавно просмотренные"
        ids={recent.filter((x) => x !== id)}
      />
    </>
  );
}
