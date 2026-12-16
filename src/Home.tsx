import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Armchair,
  Baby,
  BedDouble,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CookingPot,
  FileText,
  Laptop,
  MapPin,
  Package,
  Percent,
  Shirt,
  Snowflake,
  Sofa,
  Star,
  Users,
} from "lucide-react";
import { categories, categoryPath, img, rooms, itemPath, db } from "./data";
import { Benefits, More, Shelf } from "./ui";
import { City } from "./Header";
import { useShop } from "./store";
export const faq = [
  [
    "Как оформить заказ на сайте?",
    "Добавьте товар в корзину, нажмите «Оформить заказ» и заполните форму тестовыми данными. После подтверждения номер заказа появится в истории на этом устройстве.",
  ],
  [
    "Какие способы оплаты доступны?",
    "Можно выбрать оплату при получении, картой или в рассрочку. В демоверсии деньги не списываются.",
  ],
  [
    "Есть ли рассрочка на мебель?",
    "В примере стоимость покупки делится на восемь ежемесячных платежей. Расчёт можно посмотреть в карточке товара.",
  ],
  [
    "Как происходит доставка?",
    "Выберите город и укажите адрес или выберите пункт выдачи. Стоимость появится в итоговой сумме до подтверждения.",
  ],
  [
    "Можно ли вернуть или обменять товар?",
    "Для реальной покупки уточните условия у продавца, подготовив чек и номер заказа. Демо-заказы не требуют возврата.",
  ],
  [
    "Где найти заказ?",
    "Откройте личный кабинет и выберите «Мои заказы» в том же браузере.",
  ],
  [
    "Как сравнить мебель?",
    "Нажмите на весы у двух моделей и откройте «Сравнение». Переключатель скроет общие характеристики.",
  ],
];
export function FAQ({ all = false }: { all?: boolean }) {
  return (
    <div className="faq">
      {faq.slice(0, all ? undefined : 5).map(([q, a], i) => (
        <details key={q} open={i === 0}>
          <summary>
            {q}
            <ChevronDown />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
export function Categories({
  active,
  home = false,
}: {
  active?: string;
  home?: boolean;
}) {
  return (
    <div className={"cats " + (home ? "popular" : "")}>
      {categories
        .filter(([id], i) => !home || (i < 9 && id !== "kids"))
        .map(([id, t, pic]) => (
          <Link
            className={id === active ? "active" : ""}
            key={id}
            to={id === active ? "/catalog" : categoryPath(id)}
          >
            <img
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              src={img(pic)}
              alt=""
            />
            <span>{t}</span>
          </Link>
        ))}
    </div>
  );
}
const slides = [
  [
    "hero",
    "nicoletti",
    "Диван-кровать",
    "Николетти Люкс",
    "Независимый пружинный блок для комфортного сна",
  ],
  [
    "account",
    "bergamo",
    "Диван прямой",
    "Бергамо",
    "Спальное место 190 × 140 см и ящик для белья",
  ],
  [
    "green",
    "sorrento",
    "Угловой диван",
    "Сорренто",
    "Мягкий велюр оливкового цвета",
  ],
  ["new", "scandi", "Кресла", "и пуфы", "Уютный уголок для чтения и отдыха"],
];
function Hero() {
  const [i, set] = useState(0),
    [photo, id, t, n, d] = slides[i],
    p = db[id];
  return (
    <div className="heroRow">
      <div className={"hero slide" + i}>
        <Link
          key={i}
          to={i === 3 ? "/catalog/chairs" : itemPath(id)}
          className="slide"
        >
          <picture>
            {!i && (
              <source media="(max-width: 700px)" srcSet={img("small-hero")} />
            )}
            <img src={img(photo)} fetchPriority="high" alt="" />
          </picture>
          <div className="slideText">
            <span className="badge yellow">{p.old ? "Акция" : "Подборка"}</span>
            <strong>
              {t}
              <br />
              {n}
            </strong>
            <p>{d}</p>
            <div className="offerPrice">
              {!!p.old && <s>{p.old.toLocaleString("ru")} руб.</s>}
              <b>{i === 3 ? "от 119" : p.price.toLocaleString("ru")} руб.</b>
            </div>
            <span className="pill">
              Смотреть предложение <ChevronRight />
            </span>
          </div>
        </Link>
        <button
          className="circle prev"
          onClick={() => set((i + 3) % 4)}
          aria-label="Предыдущий баннер"
        >
          <ChevronLeft />
        </button>
        <button
          className="circle next"
          onClick={() => set((i + 1) % 4)}
          aria-label="Следующий баннер"
        >
          <ChevronRight />
        </button>
        <div className="steps">
          {slides.map(([, key], j) => (
            <button
              key={key}
              aria-label={"Баннер " + (j + 1)}
              aria-pressed={i === j}
              onClick={() => set(j)}
            />
          ))}
        </div>
      </div>
      <div className="minis">
        <Link to="/sale" className="winter">
          <Snowflake />
          <Snowflake />
          <Snowflake />
          <div>
            <strong>
              Зимняя
              <br />
              распродажа
            </strong>
            <small>Скидки на мебель для дома</small>
          </div>
          <b>
            до
            <span>
              −
              {Math.max(
                ...["atlanta", "monaco", "rimini", "pillow"].map((k) =>
                  Math.round(100 - (db[k].price * 100) / db[k].old),
                ),
              )}
              %
            </span>
          </b>
        </Link>
        <Link to="/installments" className="month">
          <img src={img("calendar")} alt="до 8 месяцев" />
          <strong>
            Рассрочка
            <br />
            на мебель
          </strong>
          <ChevronRight />
        </Link>
      </div>
    </div>
  );
}
export function Home() {
  const [points, set] = useState(false),
    city = useShop((s) => s.city);
  return (
    <div className="home">
      <h1 className="sr">Мебель и товары для дома AMI HOME</h1>
      <Hero />
      <Benefits />
      <section>
        <div className="row">
          <h2>Популярные категории</h2>
          <More to="/catalog">Весь каталог</More>
        </div>
        <Categories home />
      </section>
      <Shelf
        title="Хиты продаж"
        ids={[
          "atlanta",
          "monaco",
          "relax",
          "scandi",
          "bergamo",
          "sorrento",
          "verona",
          "lorenzo",
        ]}
      />
      <section>
        <div className="row">
          <h2>Мебель по комнатам</h2>
          <More to="/rooms">Все решения</More>
        </div>
        <div className="homeRooms">
          {[0, 1, 3, 2, 4, 5].map((r, i) => {
            const Icon = [Sofa, BedDouble, Baby, CookingPot, Shirt, Laptop][i];
            return (
              <Link key={r} to={"/rooms?room=" + rooms[r].id}>
                <img
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  src={img("room" + i)}
                  alt=""
                />
                <span>
                  <Icon />
                  {rooms[r].room}
                  <ChevronRight />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
      <div className="two promos">
        <Link to="/rooms" className="banner warm">
          <img src={img("green")} alt="" loading="lazy" decoding="async" />
          <h2>Готовые интерьерные решения</h2>
          <p>
            Подборки мебели для обустройства
            <br />
            всего пространства
          </p>
          <span className="pill">
            Смотреть решения
            <ChevronRight />
          </span>
        </Link>
        <Link to="/offers" className="banner pink">
          <img src={img("deal")} alt="" loading="lazy" decoding="async" />
          <h2>Акции и спецпредложения</h2>
          <p>
            Выгодные цены на мебель
            <br />и товары для дома
          </p>
          <span className="primary">
            Смотреть акции
            <ChevronRight />
          </span>
        </Link>
      </div>
      <Link to="/new" className="banner new warm">
        <img
          srcSet={img("small-new") + " 680w, " + img("new") + " 1600w"}
          sizes="70vw"
          src={img("new")}
          loading="lazy"
          alt=""
        />
        <span className="badge yellow">Новинка</span>
        <h2>Новинки</h2>
        <p>
          Актуальные модели
          <br />
          для современного дома
        </p>
        <span className="pill">
          Смотреть новинки
          <ChevronRight />
        </span>
      </Link>
      <Link to="/installments" className="finance pink">
        <img loading="lazy" src={img("calendar")} alt="до 8 месяцев" />
        <div>
          <h2>
            Рассрочка
            <br />
            на мебель
          </h2>
          <p>
            Оформляйте покупку
            <br />с удобной оплатой
          </p>
        </div>
        <div className="features">
          <span>
            <Percent />
            Без переплат
          </span>
          <span>
            <FileText />
            Оформление онлайн
          </span>
          <span>
            <Clock />
            Быстрое решение
          </span>
        </div>
        <span className="outline">
          Узнать подробнее
          <ChevronRight />
        </span>
      </Link>
      <div className="two company">
        <Link to="/about" className="banner">
          <img src={img("about")} alt="" loading="lazy" decoding="async" />
          <b className="red">О компании AMI</b>
          <h2>
            Белорусская сеть
            <br />
            магазинов мебели
            <br />и товаров для дома
          </h2>
          <p>
            Мебель для сна, работы и отдыха, системы хранения и текстиль. Здесь
            можно собрать интерьер по комнатам или подобрать отдельные предметы.
          </p>
          <div className="features">
            <span>
              <Star />
              Коллекции
            </span>
            <span>
              <Armchair />
              Ассортимент
            </span>
            <span>
              <Users />
              Сервис
            </span>
          </div>
          <span className="outline">
            Узнать больше о компании
            <ChevronRight />
          </span>
        </Link>
        <section className="stores">
          <h2>Магазины и пункты выдачи AMI</h2>
          <p>Выберите город и удобный способ получения заказа.</p>
          <div className="two">
            <button
              className={points ? "outline" : "primary"}
              onClick={() => set(false)}
            >
              <MapPin />
              Магазины
            </button>
            <button
              className={!points ? "outline" : "primary"}
              onClick={() => set(true)}
            >
              <Package />
              Пункты выдачи
            </button>
          </div>
          <div className="storeCard">
            <div>
              <City />
              <p>
                {points ? "Самовывоз" : "Мебельные салоны"} · {city}
              </p>
              <More to={"/stores" + (points ? "?type=pickup" : "")}>
                Смотреть адреса
              </More>
            </div>
            <img loading="lazy" src={img("store")} alt="Фасад AMI" />
          </div>
          <Benefits />
        </section>
      </div>
      <div className="two questions">
        <Link className="banner" to="/faq">
          <img loading="lazy" src={img("faq")} alt="" />
          <b className="red">FAQ</b>
          <h2>
            Часто задаваемые
            <br />
            вопросы
          </h2>
          <p>
            Ответы на популярные вопросы
            <br />о заказе, доставке, оплате
            <br />и гарантии.
          </p>
          <span className="outline">
            Все вопросы
            <ChevronRight />
          </span>
        </Link>
        <FAQ />
      </div>
    </div>
  );
}
