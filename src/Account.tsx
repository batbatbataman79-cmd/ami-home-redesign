import { useState } from "react";
import { Link, NavLink, useParams, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronRight,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Percent,
  Scale,
  User,
} from "lucide-react";
import { db, cities, count, hits, img, money, payment } from "./data";
import { notify, orderList, sum, useShop, type Order } from "./store";
import { Card, Crumbs, Empty } from "./ui";
import { Lines, Totals, profile, clearDraft } from "./Cart";
import { Missing } from "./Catalog";
const menu: [string, string, typeof User][] = [
  ["", "Обзор", LayoutDashboard],
  ["orders", "Мои заказы", Package],
  ["/favorites", "Избранное", Heart],
  ["/compare", "Сравнение", Scale],
  ["personal", "Личные данные", User],
  ["addresses", "Адреса доставки", MapPin],
  ["payment", "Способы оплаты", CreditCard],
  ["bonus", "Бонусы и скидки", Percent],
  ["notifications", "Уведомления", Bell],
];
const route = (key: string) =>
  key.startsWith("/") ? key : "/account" + (key ? "/" + key : "");
export function Login({ register = false }: { register?: boolean }) {
  const nav = useNavigate(),
    [name, set] = useState("");
  const title = register ? "Регистрация" : "Войти в личный кабинет";
  return (
    <div className="auth panel">
      <h1>{title}</h1>
      <p>
        Демонстрационный профиль без пароля и SMS. Используйте вымышленное имя.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (register && !name.trim()) return;
          profile.address = profile.birth = profile.phone = "";
          clearDraft();
          profile.name = register ? name.trim() : "Влад";
          useShop.setState({ user: profile.name, demo: !register });
          nav("/account", { replace: true });
        }}
      >
        {register && (
          <label>
            Имя
            <input
              value={name}
              onChange={(e) => set(e.target.value)}
              autoComplete="off"
              maxLength={24}
              required
              pattern=".*\S.*"
            />
          </label>
        )}
        <button className="primary">
          {register ? "Создать демопрофиль" : "Войти в демо-кабинет"}
        </button>
      </form>
      <Link className="more" to={register ? "/login" : "/register"}>
        {register ? "Уже есть профиль" : "Регистрация"}
        <ChevronRight />
      </Link>
      <small>
        Заказы и списки общие для этого браузера. В демо-кабинете также есть три
        примера заказов.
      </small>
    </div>
  );
}
function History({ orders }: { orders: Order[] }) {
  return orders.length ? (
    <div className="history panel">
      <div>
        <span>№ заказа</span>
        <span>Дата</span>
        <span>Состав</span>
        <span>Сумма</span>
        <span>Статус</span>
      </div>
      {orders.map((o) => (
        <Link key={o.number} to={route("orders/" + o.number)}>
          <b>№ {o.number}</b>
          <span>{o.date}</span>
          <span>
            <img
              src={img(db[o.lines[0].id].cover)}
              alt={db[o.lines[0].id].model}
            />
            {o.lines.length > 1 && " +" + (o.lines.length - 1)}
          </span>
          <b>{money(sum(o.lines, o.promo, o.shipping, o.points).total)}</b>
          <span className="status" data-status={o.status}>
            {o.status}
          </span>
          <ChevronRight />
        </Link>
      ))}
    </div>
  ) : (
    <Empty title="У вас пока нет заказов" />
  );
}
const pointsLabel = (n: number) => count(n, ["балл", "балла", "баллов"]);
function Settings({ section }: { section: string }) {
  const { user, update, pay, notifications, balance, city } = useShop();
  const [name, set] = useState(profile.name || user),
    [address, save] = useState(profile.address),
    [phone, setPhone] = useState(profile.phone),
    [birth, setBirth] = useState(profile.birth),
    [town, setTown] = useState(city);
  if (section === "bonus")
    return (
      <>
        <div className="banner warm">
          <img src={img("bonus")} alt="" />
          <h2>{pointsLabel(balance)}</h2>
          <p>
            10 баллов = 1 BYN. В корзине можно оплатить баллами до 10% базовой
            цены товаров.
            <br />
            Для скидки 5% введите AMI5 в корзине.
          </p>
          <Link className="outline" to="/sale">
            Скидки
          </Link>
        </div>
        {balance > 0 && (
          <section className="bonusProducts">
            <h2>На что потратить баллы</h2>
            <div className="grid">
              {hits.slice(0, 4).map((id) => (
                <div key={id}>
                  <Card id={id} mode="compact" />
                  <b className="red">
                    Экономия {money(Math.min(balance, db[id].price) / 10)}
                  </b>
                </div>
              ))}
            </div>
          </section>
        )}
      </>
    );
  if (section === "notifications")
    return (
      <label className="radio">
        <input
          type="checkbox"
          checked={notifications}
          onChange={(e) => update({ notifications: e.target.checked })}
        />
        Уведомления о заказах в кабинете
      </label>
    );
  if (section === "payment")
    return (
      <>
        {payment.map((v) => (
          <label key={v} className="radio">
            <input
              type="radio"
              name="pay"
              checked={pay === v}
              onChange={() => {
                update({ pay: v });
                clearDraft();
                notify("Способ оплаты сохранён");
              }}
            />
            {v}
          </label>
        ))}
      </>
    );
  const personal = section === "personal";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (personal) {
          profile.name = name.trim();
          profile.phone = phone.trim();
          profile.birth = birth;
        }
        profile.address = address.trim();
        update({ city: town, ...(personal ? { user: profile.name } : {}) });
        clearDraft();
        notify("Изменения сохранены");
      }}
    >
      <p>
        Только вымышленные данные. Значения действуют до перезагрузки страницы.
      </p>
      {personal && (
        <>
          <label>
            Имя
            <input
              autoComplete="off"
              value={name}
              onChange={(e) => set(e.target.value)}
              required
              maxLength={24}
              pattern="[\p{L}][\p{L} '\-]+"
              title="Укажите имя из двух и более букв"
            />
          </label>
          <label>
            Телефон
            <input
              autoComplete="off"
              type="tel"
              value={phone}
              placeholder="+375 29 000-00-00"
              onChange={(e) => setPhone(e.target.value)}
              maxLength={24}
              onInput={(e) =>
                e.currentTarget.setCustomValidity(
                  !e.currentTarget.value ||
                    /^(375|80)\d{9}$/.test(
                      e.currentTarget.value.replace(/\D/g, ""),
                    )
                    ? ""
                    : "Пример номера +375 29 000-00-00",
                )
              }
            />
          </label>
          <label>
            Дата рождения
            <input
              type="date"
              autoComplete="off"
              value={birth}
              max={new Date().toLocaleDateString("sv-SE")}
              onChange={(e) => setBirth(e.target.value)}
            />
          </label>
        </>
      )}
      <label>
        Город
        <select value={town} onChange={(e) => setTown(e.target.value)}>
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        {personal ? "Адрес доставки" : "Основной адрес доставки"}
        <input
          autoComplete="off"
          placeholder="Улица, дом, квартира"
          value={address}
          minLength={5}
          maxLength={100}
          required={!personal}
          onChange={(e) => save(e.target.value)}
        />
      </label>
      <button className="primary">Сохранить</button>
      {!personal && (
        <button
          type="button"
          className="outline"
          onClick={() => {
            save("");
            profile.address = "";
            clearDraft();
            notify("Адрес удалён");
          }}
        >
          Удалить адрес
        </button>
      )}
    </form>
  );
}
export function Account() {
  const { section = "", number } = useParams(),
    nav = useNavigate(),
    state = useShop(),
    orders = orderList(state),
    last = orders[0],
    order = orders.find((o) => String(o.number) === number);
  const title = menu.find((x) => x[0] === section)?.[1];
  if (!title || (number && !order)) return <Missing />;
  if (!state.user && !order) return <Login />;
  const overview = !section && !number;
  return (
    <>
      <Crumbs
        name={overview ? "Личный кабинет" : order ? "Заказ № " + number : title}
        trail={overview ? [] : [["Личный кабинет", "/account"]]}
      />
      <h1>
        {overview ? "Личный кабинет" : order ? "Заказ № " + number : title}
      </h1>
      <div className="sidebar profile">
        <nav className="panel">
          {menu.map(([key, t, Icon]) => (
            <NavLink key={key} to={route(key)} end={!key}>
              <Icon />
              {t}
            </NavLink>
          ))}
          {state.user && (
            <button
              onClick={() => {
                state.update({ user: "", demo: false, usePoints: false });
                profile.name =
                  profile.phone =
                  profile.birth =
                  profile.address =
                    "";
                clearDraft();
                nav("/");
              }}
            >
              <LogOut />
              Выйти
            </button>
          )}
        </nav>
        <div>
          {overview ? (
            <>
              <div className="banner greeting">
                <img src={img("account")} alt="" />
                <h2>Здравствуйте, {state.user}!</h2>
                <p>
                  Управляйте заказами, избранным и личными данными
                  <br />в одном месте
                </p>
              </div>
              <div className="stats">
                {[1, 2, 3, 7].map((k, i) => {
                  const [key, t, Icon] = menu[k];
                  return (
                    <Link className="panel" key={key} to={route(key)}>
                      <Icon />
                      <span>
                        {t}
                        <b>
                          {
                            [
                              orders.length,
                              state.fav.length + state.saved.length,
                              state.compare.length,
                              pointsLabel(state.balance),
                            ][i]
                          }
                        </b>
                      </span>
                      <ChevronRight />
                    </Link>
                  );
                })}
              </div>
              <div className="two lastOrder">
                {last && (
                  <section>
                    <h2>Последний заказ</h2>
                    <Link className="panel" to={route("orders/" + last.number)}>
                      <img src={img(db[last.lines[0].id].cover)} alt="" />
                      <div>
                        <b>Заказ № {last.number}</b>
                        <small>от {last.date}</small>
                        <span className="status">{last.status}</span>
                      </div>
                      <b>
                        {money(
                          sum(
                            last.lines,
                            last.promo,
                            last.shipping,
                            last.points,
                          ).total,
                        )}
                      </b>
                      <ChevronRight />
                    </Link>
                  </section>
                )}
                <Link className="banner" to="/account/bonus">
                  <img src={img("bonus")} alt="" />
                  <h3>Ваши бонусы</h3>
                  <h2 className="red">{pointsLabel(state.balance)}</h2>
                  <small>Демонстрационный баланс</small>
                </Link>
              </div>
              <div className="row">
                <h2>История заказов</h2>
                <Link className="more" to="/account/orders">
                  Смотреть все
                  <ChevronRight />
                </Link>
              </div>
              <History orders={orders.slice(0, 3)} />
            </>
          ) : order ? (
            <>
              <div className="row">
                <Link className="more" to="/account/orders">
                  Все заказы
                </Link>
                <span className="status">{order.status}</span>
              </div>
              <p>
                {order.date} · {order.city} · {order.method} · {order.pay}
              </p>
              <Lines lines={order.lines} />
              <div className="panel totals">
                <Totals {...order} delivery />
              </div>
            </>
          ) : section === "orders" ? (
            <History orders={orders} />
          ) : (
            <section className="panel settings">
              <Settings section={section} />
              {section === "notifications" && state.notifications && last && (
                <p>
                  Заказ № {last.number} · {last.status}
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
