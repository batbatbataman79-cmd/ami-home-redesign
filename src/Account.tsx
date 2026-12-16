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
import { db, img, money, payment } from "./data";
import { notify, orderList, sum, useShop, type Order } from "./store";
import { Crumbs, Empty } from "./ui";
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
              src={img(db[o.lines[0].id].images[0])}
              alt={db[o.lines[0].id].model}
            />
            {o.lines.length > 1 && " +" + (o.lines.length - 1)}
          </span>
          <b>{money(sum(o.lines, o.promo, o.shipping).total)}</b>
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
function Settings({ section }: { section: string }) {
  const { user, update, pay, notifications } = useShop();
  const [name, set] = useState(profile.name || user),
    [address, save] = useState(profile.address);
  if (section === "bonus")
    return (
      <div className="banner warm">
        <img src={img("bonus")} alt="" />
        <h2>580 баллов</h2>
        <p>
          Демонстрационный баланс.
          <br />
          Для скидки 5% введите AMI5 в корзине.
        </p>
        <Link className="outline" to="/sale">
          Скидки
        </Link>
      </div>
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
          update({ user: profile.name });
        } else profile.address = address.trim();
        clearDraft();
        notify("Изменения сохранены");
      }}
    >
      <p>
        Только вымышленные данные. Значения действуют до перезагрузки страницы.
      </p>
      <label>
        {personal ? "Имя" : "Основной адрес доставки"}
        <input
          autoComplete="off"
          placeholder={personal ? "Имя" : "улица Примерная, дом 1"}
          value={personal ? name : address}
          maxLength={personal ? 24 : 100}
          required
          pattern=".*\S.*"
          onChange={(e) =>
            personal ? set(e.target.value) : save(e.target.value)
          }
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
                state.update({ user: "", demo: false });
                profile.name = profile.address = "";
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
                              "580 баллов",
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
                      <img src={img(db[last.lines[0].id].images[0])} alt="" />
                      <div>
                        <b>Заказ № {last.number}</b>
                        <small>от {last.date}</small>
                        <span className="status">{last.status}</span>
                      </div>
                      <b>
                        {money(
                          sum(last.lines, last.promo, last.shipping).total,
                        )}
                      </b>
                      <ChevronRight />
                    </Link>
                  </section>
                )}
                <Link className="banner" to="/account/bonus">
                  <img src={img("bonus")} alt="" />
                  <h3>Ваши бонусы</h3>
                  <h2 className="red">580 баллов</h2>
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
