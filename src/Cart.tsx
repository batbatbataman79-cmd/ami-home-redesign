import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  CheckCircle,
  ChevronRight,
  Heart,
  Minus,
  Percent,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  cities,
  count,
  db,
  img,
  itemPath,
  money,
  payment,
  pickup,
  palette,
} from "./data";
import {
  lineKey,
  notify,
  sum,
  redeemable,
  track,
  unit,
  useShop,
  type Line,
  type Order,
} from "./store";
import { Benefits, Crumbs, Empty, Shelf } from "./ui";
import { colorImages, related } from "./Product";
import { Missing } from "./Catalog";
export function Lines({
  lines,
  edit = false,
}: {
  lines: Line[];
  edit?: boolean;
}) {
  const { change, update, fav } = useShop();
  return (
    <div className={"lines panel " + (!edit ? "summaryLines" : "")}>
      {lines.map((l, i) => {
        const p = db[l.id],
          pic =
            (l.id === "bergamo" &&
              colorImages[l.color] &&
              "cut-" + colorImages[l.color]) ||
            p.cover;
        return (
          <article key={lineKey(l)} className="cartLine">
            <Link to={itemPath(l.id)}>
              <img src={img(pic)} alt={p.name} />
            </Link>
            <div>
              <h3>
                <Link to={itemPath(l.id)}>{p.name}</Link>
              </h3>
              <small>Арт. {p.sku}</small>
              <p className="lineColor">
                <i style={{ background: palette[l.color] }} />
                {l.color} · {l.fabric}
              </p>
              {l.option !== "Стандарт" && <small>{l.option}</small>}
            </div>
            {edit ? (
              <div className="qty">
                <button
                  disabled={l.qty === 1}
                  aria-label="Уменьшить"
                  onClick={() => change(i, l.qty - 1)}
                >
                  <Minus />
                </button>
                <b className="enter" key={l.qty}>
                  {l.qty}
                </b>
                <button
                  aria-label="Увеличить"
                  onClick={() => change(i, l.qty + 1)}
                >
                  <Plus />
                </button>
              </div>
            ) : (
              <span>{l.qty} шт.</span>
            )}
            <div className="price">
              <strong className="red">{money(unit(l) * l.qty)}</strong>
              {!!p.old && <s>{money((unit(l) + p.old - p.price) * l.qty)}</s>}
            </div>
            {edit && (
              <div className="lineAct">
                <button
                  title="Переместить в избранное"
                  aria-label="Переместить в избранное"
                  onClick={() => {
                    if (!fav.includes(l.id)) update({ fav: [l.id, ...fav] });
                    change(i, 0);
                    notify("Перемещено в избранное", "/favorites");
                  }}
                >
                  <Heart />
                </button>
                <button aria-label="Удалить товар" onClick={() => change(i, 0)}>
                  <X />
                </button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
export function Totals({
  lines,
  promo,
  shipping = 0,
  delivery = false,
  points = 0,
}: {
  lines: Line[];
  promo: boolean;
  shipping?: number;
  delivery?: boolean;
  points?: number;
}) {
  const { qty, base, saving, code, total } = sum(
    lines,
    promo,
    shipping,
    points,
  );
  return (
    <>
      <h2>Итого</h2>
      <dl>
        <div>
          <dt>Товары ({qty})</dt>
          <dd>{money(base + saving)}</dd>
        </div>
        {saving > 0 && (
          <div className="red">
            <dt>Скидка</dt>
            <dd>−{money(saving)}</dd>
          </div>
        )}
        {promo && (
          <div className="red">
            <dt>Промокод</dt>
            <dd>−{money(code)}</dd>
          </div>
        )}
        {points > 0 && (
          <div className="red">
            <dt>Баллы</dt>
            <dd>−{money(points / 10)}</dd>
          </div>
        )}
        {delivery && (
          <div>
            <dt>Доставка</dt>
            <dd>{shipping ? money(shipping) : "Бесплатно"}</dd>
          </div>
        )}
        <div className="total">
          <dt>К оплате</dt>
          <dd>{money(total)}</dd>
        </div>
      </dl>
    </>
  );
}
export function Cart() {
  const { cart, promo, update, balance, user, usePoints } = useShop(),
    [error, set] = useState(false);
  const availablePoints = user ? redeemable(cart, balance) : 0;
  useEffect(() => track("view_cart"), []);
  return (
    <>
      <Crumbs name="Корзина" />
      {!cart.length ? (
        <Empty title="Корзина пуста">
          <p>Добавьте товары из каталога или избранного.</p>
        </Empty>
      ) : (
        <div className="cartLayout">
          <div>
            <div className="row">
              <h1>
                Корзина <small>{count(sum(cart).qty)}</small>
              </h1>
              <button
                onClick={() => {
                  cart.forEach((l) => track("remove_from_cart", { id: l.id }));
                  update({ cart: [], promo: false, usePoints: false });
                }}
              >
                <Trash2 />
                Очистить корзину
              </button>
            </div>
            <Lines lines={cart} edit />
            <Shelf
              title="Вам может понадобиться"
              ids={related.filter((id) => !cart.some((l) => l.id === id))}
            />
          </div>
          <aside>
            <div className="panel totals">
              <Totals
                lines={cart}
                promo={promo}
                points={usePoints ? availablePoints : 0}
              />
              {availablePoints > 0 && (
                <label className="radio">
                  <input
                    type="checkbox"
                    checked={usePoints}
                    onChange={(e) => update({ usePoints: e.target.checked })}
                  />
                  Списать баллы (−{money(availablePoints / 10)})
                </label>
              )}
              {promo ? (
                <button
                  className="more"
                  onClick={() => update({ promo: false })}
                >
                  Убрать AMI5
                  <X />
                </button>
              ) : (
                <details>
                  <summary>
                    Есть промокод?
                    <ChevronRight />
                  </summary>
                  <form
                    className="inline"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const valid =
                        String(new FormData(e.currentTarget).get("code"))
                          .trim()
                          .toUpperCase() === "AMI5";
                      set(!valid);
                      update({ promo: valid });
                    }}
                  >
                    <input
                      aria-label="Промокод"
                      name="code"
                      placeholder="Демо · AMI5"
                    />
                    <button className="outline">Применить</button>
                  </form>
                  {error && (
                    <small role="alert" className="red">
                      Проверьте код. Попробуйте AMI5.
                    </small>
                  )}
                </details>
              )}
              <Link className="primary" to="/checkout">
                Оформить заказ
                <ChevronRight />
              </Link>
              <Link
                className="outline"
                to="/checkout"
                state={{ pay: payment[2] }}
              >
                <Percent />
                Купить в рассрочку
              </Link>
            </div>
            <Benefits mode="cart" />
          </aside>
        </div>
      )}
    </>
  );
}
export const profile = { name: "", phone: "", address: "", birth: "" };
const blank = () => ({
  name: profile.name || (useShop.getState().user === "Влад" ? "Влад" : ""),
  birth: profile.birth,
  phone: profile.phone,
  address: profile.address,
  city: useShop.getState().city,
  method: "Доставка",
  point: pickup[0],
  pay: useShop.getState().pay,
  comment: "",
});
let draft: ReturnType<typeof blank> | undefined;
export function clearDraft() {
  draft = undefined;
}
export function Checkout() {
  const nav = useNavigate(),
    loc = useLocation(),
    { cart, promo, update, orders, balance, user, usePoints } = useShop();
  const [data, set] = useState(() => ({
    ...(draft || blank()),
    pay: String(loc.state?.pay || draft?.pay || useShop.getState().pay),
  }));
  const [errors, validate] = useState<Record<string, string>>({});
  const ship = data.method === "Доставка",
    shipping = ship ? (data.city === "Минск" ? 29 : 49) : 0;
  const points = user && usePoints ? redeemable(cart, balance) : 0;
  const { total } = sum(cart, promo, shipping, points);
  useEffect(() => track("begin_checkout"), []);
  function field(k: keyof typeof data, value: string) {
    const next = { ...data, [k]: value };
    set(next);
    draft = next;
    validate({ ...errors, [k]: "" });
    if (k === "pay") track("add_payment_info", { method: value });
    if (k === "method") track("add_shipping_info", { method: value });
  }
  function submit() {
    const err: Record<string, string> = {};
    if (!/^\p{L}[\p{L} '-]+$/u.test(data.name.trim()))
      err.name = "Укажите имя из двух и более букв";
    if (!/^(375|80)\d{9}$/.test(data.phone.replace(/\D/g, "")))
      err.phone = "Пример номера +375 29 000-00-00";
    if (ship && data.address.trim().length < 5)
      err.address = "Введите улицу и номер дома";
    validate(err);
    if (Object.keys(err).length) {
      document.getElementById(Object.keys(err)[0])?.focus();
      return;
    }
    const order: Order = {
      number: (orders[0]?.number || 154872) + 1,
      date: new Date().toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      city: data.city,
      pay: data.pay,
      method: ship ? data.method : "Самовывоз · " + data.point,
      shipping,
      lines: cart,
      points,
      promo,
      status: "В обработке",
    };
    update({
      orders: [order, ...orders],
      balance: balance - points,
      usePoints: false,
      cart: [],
      promo: false,
      city: data.city,
    });
    track("demo_purchase", { number: order.number, value: total });
    clearDraft();
    nav("/success/" + order.number, { replace: true });
  }
  function input(k: keyof typeof data, label: string, example: string) {
    return (
      <label>
        {label}
        <input
          id={k}
          value={data[k]}
          placeholder={example}
          type={k === "phone" ? "tel" : "text"}
          onChange={(e) => field(k, e.target.value)}
          aria-invalid={!!errors[k]}
          aria-describedby={errors[k] ? k + "Error" : undefined}
        />
        {errors[k] && (
          <small role="alert" id={k + "Error"} className="red">
            {errors[k]}
          </small>
        )}
      </label>
    );
  }
  if (!cart.length) return <Empty title="Корзина пуста" />;
  return (
    <>
      <Crumbs name="Оформление заказа" trail={[["Корзина", "/cart"]]} />
      <h1>Оформление заказа</h1>
      <form
        className="cartLayout checkout"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div>
          <section className="panel">
            <div className="row">
              <h2>Контактные данные</h2>
              <button
                className="more"
                type="button"
                onClick={() => {
                  draft = {
                    ...data,
                    name: "Влад",
                    phone: "+375 29 000-00-00",
                    address: "ул. Примерная, 1",
                  };
                  set(draft);
                  validate({});
                }}
              >
                Заполнить пример
              </button>
            </div>
            <p>
              Демонстрационный заказ. Используйте только вымышленные данные.
            </p>
            <div className="two">
              {input("name", "Имя", "Влад")}
              {input("phone", "Телефон", "+375 29 000-00-00")}
              {data.birth && (
                <small>
                  Дата рождения из профиля —{" "}
                  {data.birth.split("-").reverse().join(".")}
                </small>
              )}
            </div>
          </section>
          <section className="panel">
            <h2>Получение</h2>
            <label>
              Город
              <select
                value={data.city}
                onChange={(e) => field("city", e.target.value)}
              >
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="chips">
              {["Доставка", "Самовывоз"].map((v) => (
                <button
                  type="button"
                  className="outline"
                  key={v}
                  aria-pressed={data.method === v}
                  onClick={() => field("method", v)}
                >
                  {v}
                </button>
              ))}
            </div>
            {ship ? (
              input("address", "Адрес доставки", "Улица, дом, квартира")
            ) : (
              <label>
                Пункт выдачи
                <select
                  value={data.point}
                  onChange={(e) => field("point", e.target.value)}
                >
                  {pickup.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            )}
          </section>
          <section className="panel">
            <h2>Способ оплаты</h2>
            {payment.map((v) => (
              <label className="radio" key={v}>
                <input
                  type="radio"
                  name="payment"
                  checked={data.pay === v}
                  onChange={() => field("pay", v)}
                />
                {v}
              </label>
            ))}
            {data.pay === payment[2] && (
              <p>Ориентировочно {money(total / 8)} в месяц</p>
            )}
            {input("comment", "Комментарий к заказу", "Необязательно")}
          </section>
          <h2>Состав заказа</h2>
          <Lines lines={cart} />
        </div>
        <aside>
          <div className="panel totals">
            <Totals
              lines={cart}
              promo={promo}
              shipping={shipping}
              points={points}
              delivery
            />
            <button className="primary">
              Подтвердить заказ
              <ChevronRight />
            </button>
            <Link className="outline" to="/cart">
              Вернуться в корзину
            </Link>
            <small>Без оплаты и отправки заказа в AMI</small>
          </div>
        </aside>
      </form>
    </>
  );
}
export function Success() {
  const { number } = useParams(),
    order = useShop((s) => s.orders.find((o) => String(o.number) === number));
  return order ? (
    <div className="empty enter">
      <CheckCircle color="green" size={60} />
      <h1>Заказ № {number} оформлен</h1>
      <p>
        {order.method} · {order.city} ·{" "}
        {money(
          sum(order.lines, order.promo, order.shipping, order.points).total,
        )}
      </p>
      <p>
        Заказ сохранён в этом браузере. Магазин его не получит, списаний не
        будет.
      </p>
      <Link className="primary" to={"/account/orders/" + number}>
        Посмотреть заказ
      </Link>
      <Link className="more" to="/">
        На главную
      </Link>
    </div>
  ) : (
    <Missing />
  );
}
