import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db, payment, type Product } from "./data";
export type EventName =
  | "view_item_list"
  | "select_item"
  | "view_item"
  | "search"
  | "apply_filter"
  | "add_to_wishlist"
  | "add_to_compare"
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "add_shipping_info"
  | "add_payment_info"
  | "demo_purchase";
export function track(
  event: EventName,
  data: Record<string, string | number> = {},
) {
  window.dispatchEvent(
    new CustomEvent("ami:analytics", { detail: { event, ...data } }),
  );
}
export type Line = {
  id: string;
  color: string;
  fabric: string;
  option: string;
  qty: number;
};
export function line(
  p: Product,
  color = p.color,
  fabric = p.material,
  option = p.options[0],
): Line {
  return { id: p.id, color, fabric, option, qty: 1 };
}
export function extra(l: Line) {
  const p = db[l.id];
  return (
    (l.fabric === p.material ? 0 : 60) +
    (l.option === p.options[0] ? 0 : p.cat === "beds" ? 350 : 90)
  );
}
export const unit = (l: Line) => db[l.id].price + extra(l);
export const available = (l: Line) =>
  db[l.id].stock && !(l.id === "bergamo" && l.color === "Белый");
export const lineKey = (l: Line) =>
  [l.id, l.color, l.fabric, l.option].join("|");
export function sum(lines: Line[], promo = false, shipping = 0, points = 0) {
  const qty = lines.reduce((n, l) => n + l.qty, 0);
  const base = lines.reduce((n, l) => n + unit(l) * l.qty, 0);
  const saving = lines.reduce(
    (n, l) => n + (db[l.id].old ? db[l.id].old - db[l.id].price : 0) * l.qty,
    0,
  );
  const code = promo ? Math.round(base * 5) / 100 : 0;
  return {
    qty,
    base,
    saving,
    code,
    total: base - code + shipping - points / 10,
  };
}
export function redeemable(lines: Line[], balance: number) {
  return Math.min(
    balance,
    lines.reduce((n, l) => n + db[l.id].price * l.qty, 0),
  );
}
export type Order = {
  points?: number;
  number: number;
  date: string;
  lines: Line[];
  status: string;
  city: string;
  method: string;
  pay: string;
  shipping: number;
  promo: boolean;
};
export const examples: Order[] = ["bergamo", "sorrento", "lorenzo"].map(
  (id, i) => ({
    number: [154872, 154321, 153990][i],
    date: ["14 декабря 2026", "2 декабря 2026", "20 ноября 2026"][i],
    lines: [line(db[id])],
    status: ["В обработке", "Передан в доставку", "Завершён"][i],
    city: "Минск",
    method: "Самовывоз",
    pay: payment[0],
    shipping: 0,
    promo: false,
  }),
);
type Data = {
  balance: number;
  usePoints: boolean;
  city: string;
  fav: string[];
  compare: string[];
  saved: string[];
  recent: string[];
  history: string[];
  cart: Line[];
  promo: boolean;
  user: string;
  orders: Order[];
  pay: string;
  notifications: boolean;
  demo: boolean;
};
type Store = Data & {
  update: (data: Partial<Data>) => void;
  toggle: (key: "fav" | "compare" | "saved", id: string) => void;
  add: (...lines: Line[]) => void;
  change: (index: number, qty: number) => void;
};
export const useShop = create<Store>()(
  persist(
    (set, get) => ({
      city: "Минск",
      balance: 580,
      usePoints: false,
      fav: [],
      compare: [],
      saved: [],
      history: [],
      recent: [],
      cart: [],
      promo: false,
      user: "",
      orders: [],
      pay: payment[0],
      notifications: true,
      demo: false,
      update: set,
      toggle: (key, id) => {
        const a = get()[key],
          has = a.includes(id);
        set({ [key]: has ? a.filter((x) => x !== id) : [id, ...a] });
        if (!has)
          track(key === "compare" ? "add_to_compare" : "add_to_wishlist", {
            id,
          });
        notify(
          has
            ? "Удалено из списка"
            : key === "compare"
              ? "Добавлено к сравнению"
              : "Добавлено в избранное",
          key === "compare" ? "/compare" : "/favorites",
        );
      },
      add: (...lines) => {
        const cart = get().cart.slice();
        for (const l of lines.filter(available)) {
          const i = cart.findIndex((x) => lineKey(x) === lineKey(l));
          if (i < 0) cart.push(l);
          else cart[i] = { ...l, qty: l.qty + cart[i].qty };
          track("add_to_cart", { id: l.id, quantity: l.qty });
        }
        set({ cart });
        notify("Добавлено в корзину", "/cart");
      },
      change: (i, qty) => {
        const cart = get().cart.slice();
        if (qty < 1) {
          track("remove_from_cart", { id: cart[i].id });
          cart.splice(i, 1);
        } else cart[i] = { ...cart[i], qty };
        set({
          cart,
          usePoints: !!cart.length && get().usePoints,
          promo: !!cart.length && get().promo,
        });
      },
    }),
    {
      name: "ami-home:portfolio:v1",
      partialize: ({ user, ...state }) => ({
        ...state,
        user: user === "Влад" ? user : user ? "Гость" : "",
      }),
    },
  ),
);
export const toast = create<{ msg: string; to: string }>(() => ({
  msg: "",
  to: "",
}));
let timer = 0;
export function notify(msg: string, to = "") {
  clearTimeout(timer);
  toast.setState({ msg, to });
  timer = window.setTimeout(() => toast.setState({ msg: "", to: "" }), 2600);
}
export const orderList = (s: Store) =>
  s.demo ? [...s.orders, ...examples] : s.orders;
