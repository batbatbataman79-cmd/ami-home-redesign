import { Link, useParams, useSearchParams } from "react-router-dom";
import { cities, img, pickup } from "./data";
import { Benefits, Crumbs } from "./ui";
import { City } from "./Header";
import { FAQ } from "./Home";
import { useShop } from "./store";
import { Missing } from "./Catalog";
const pages: Record<string, string[]> = {
  delivery: [
    "Доставка и оплата",
    "Получение заказа",
    "Для Минска доставка стоит 29 BYN, для остальных городов из списка — 49 BYN. Самовывоз бесплатный. Итог зависит от города и способа получения.",
    "Как оплатить",
    "Выберите оплату при получении, картой или рассрочку. Вводить реквизиты не нужно.",
  ],
  installments: [
    "Рассрочка на мебель",
    "Как разделить платёж",
    "Выберите «Купить в рассрочку» в корзине или карточке. В примере сумма делится на восемь месяцев без процентов.",
    "Пример расчёта",
    "Если сумма заказа 800 BYN, ежемесячный платёж составит 100 BYN. График примерный. Заявка в банк не создаётся.",
  ],
  warranty: [
    "Гарантия и возврат",
    "Условия примера",
    "Для сравнения моделей в каталоге указан условный срок гарантии 24 месяца. Реальные сроки, исключения и порядок обмена уточняйте у продавца.",
    "Порядок обращения",
    "Сохраните чек, сфотографируйте дефект и подготовьте артикул. Обратитесь в магазин, где купили мебель. В демоверсии обращения не отправляются.",
  ],
  about: [
    "О компании AMI",
    "Мебель для дома в Беларуси",
    "В этом проекте представлена концепция интернет-магазина белорусской сети AMI. Она объединяет мебель для отдыха, сна, работы и хранения.",
    "Возможности магазина",
    "Сравните габариты, проверьте оттенки и добавьте вещи в избранное. Для обустройства целой комнаты откройте готовые подборки.",
  ],
  privacy: [
    "Конфиденциальность",
    "Что сохраняется",
    "В браузере хранятся корзина, настройки, история поиска и демонстрационные заказы. Для удаления очистите данные сайта. Не вводите реальные персональные данные.",
    "Что отправляется",
    "Сайт не передаёт заказы, адреса, контакты и события аналитики продавцу. GitHub Pages обслуживает запросы к статическим файлам.",
  ],
  faq: ["Вопросы и ответы"],
  stores: ["Магазины и пункты выдачи"],
};
export function Info() {
  const { page = "" } = useParams(),
    [params, set] = useSearchParams(),
    city = useShop((s) => s.city);
  if (!Object.hasOwn(pages, page)) return <Missing />;
  const [title, a, b, c, d] = pages[page],
    points = params.has("type");
  return (
    <>
      <Crumbs name={title} />
      <div className="info">
        <h1>{title}</h1>
        <p>
          Неофициальный концепт. Все адреса, контакты и условия приведены для
          демонстрации.
        </p>
        {page === "stores" ? (
          <>
            <div className="toolsRow">
              <select
                aria-label="Город"
                value={city}
                onChange={(e) => useShop.setState({ city: e.target.value })}
              >
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <button
                className="outline"
                aria-pressed={!points}
                onClick={() => set({})}
              >
                Магазины
              </button>
              <button
                className="outline"
                aria-pressed={points}
                onClick={() => set({ type: "pickup" })}
              >
                Пункты выдачи
              </button>
            </div>
            <div className="two storeList">
              <img src={img("store")} alt="Пример мебельного салона AMI" />
              <div>
                {(points ? pickup : ["Мебельный салон «Пример»"]).map(
                  (v, i) => (
                    <section className="panel" key={v}>
                      <h2>{v}</h2>
                      <p>
                        {city}, ул. Демонстрационная, {i + 1}
                      </p>
                      Ежедневно с 10 до 20 · 7690
                    </section>
                  ),
                )}
              </div>
            </div>
          </>
        ) : (
          a && (
            <>
              <div className="banner warm">
                <img src={img(page === "about" ? "green" : "ideas")} alt="" />
                <h2>{a}</h2>
                <p>{b}</p>
                {page === "delivery" ? (
                  <City />
                ) : (
                  <Link
                    className="outline"
                    to={page === "about" ? "/rooms" : "/catalog"}
                  >
                    {page === "about" ? "Готовые решения" : "Каталог"}
                  </Link>
                )}
              </div>
              <section>
                <h2>{c}</h2>
                <p>{d}</p>
              </section>
            </>
          )
        )}
        {page !== "privacy" && (
          <>
            <Benefits />
            {page !== "faq" && <h2>Часто задаваемые вопросы</h2>}
            <FAQ all />
          </>
        )}
      </div>
    </>
  );
}
